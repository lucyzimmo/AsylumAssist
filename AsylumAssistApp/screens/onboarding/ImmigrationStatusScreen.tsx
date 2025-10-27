import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { StackScreenProps } from '@react-navigation/stack';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { DateDropdown } from '../../components/forms/DateDropdown';
import { Dropdown } from '../../components/ui/Dropdown';
import { AuthStackParamList } from '../../types/navigation';
import { getCourtOptions, getCourtLocationOptions, getCityKeyFromMultiCode } from '../../constants/immigrationCourts';

interface ImmigrationStatusFormData {
  hasCase: 'yes' | 'no' | 'removed' | 'closed' | '';
  nextHearingDate?: Date | null;
  assignedCourt?: string;
}

type ImmigrationStatusScreenProps = StackScreenProps<AuthStackParamList, 'ImmigrationStatus'>;

export const ImmigrationStatusScreen: React.FC<ImmigrationStatusScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const [showEOIRInfo, setShowEOIRInfo] = useState(false);
  const [showCourtHearingInfo, setShowCourtHearingInfo] = useState(false);
  const [showAssignedCourtInfo, setShowAssignedCourtInfo] = useState(false);
  const [showChangeVenueInfo, setShowChangeVenueInfo] = useState(false);
  const [showCourtLocationModal, setShowCourtLocationModal] = useState(false);
  const [selectedCityKey, setSelectedCityKey] = useState<string | null>(null);
  const [courtOnChange, setCourtOnChange] = useState<((value: string) => void) | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isValid },
  } = useForm<ImmigrationStatusFormData>({
    defaultValues: {
      hasCase: '',
      nextHearingDate: null,
      assignedCourt: '',
    },
    mode: 'onChange',
  });

  const hasCase = watch('hasCase');
  const nextHearingDate = watch('nextHearingDate');
  const assignedCourt = watch('assignedCourt');

  const handleCourtSelection = (value: string, onChange: (value: string) => void) => {
    console.log('Court selected:', value);

    // Check if this is a multi-location city
    if (value.startsWith('MULTI_')) {
      const cityKey = getCityKeyFromMultiCode(value);
      console.log('Multi-location city selected:', cityKey);
      if (cityKey) {
        setSelectedCityKey(cityKey);
        setCourtOnChange(() => onChange);
        setShowCourtLocationModal(true);
      }
    } else {
      onChange(value);
    }
  };

  const handleCourtLocationSelection = (courtCode: string) => {
    console.log('Court location selected:', courtCode);
    if (courtOnChange) {
      courtOnChange(courtCode);
    }
    setShowCourtLocationModal(false);
    setSelectedCityKey(null);
  };

  // Debug: Log when modal opens
  useEffect(() => {
    if (showCourtLocationModal && selectedCityKey) {
      console.log('Modal opened for city:', selectedCityKey);
      const locations = getCourtLocationOptions(selectedCityKey);
      console.log('Available locations:', locations);
      console.log('Number of locations:', locations.length);
    }
  }, [showCourtLocationModal, selectedCityKey]);


  // Trigger validation when hasCase changes
  useEffect(() => {
    if (hasCase) {
      trigger(['nextHearingDate', 'assignedCourt']);
    }
  }, [hasCase, trigger]);

  const handleContinue = (data: ImmigrationStatusFormData) => {
    // Save form data to context/storage
    const combinedData = {
      ...route?.params?.asylumStatusData,
      visitedEOIR: 'yes' as const, // Always true since they answered the EOIR question
      hasCase: data.hasCase as 'yes' | 'no',
      nextHearingDate: data.nextHearingDate?.toISOString(),
      assignedCourt: data.assignedCourt,
      entryDate: route?.params?.asylumStatusData?.entryDate || '',
      hasFiledI589: route?.params?.asylumStatusData?.hasFiledI589 || 'not-sure',
      i589SubmissionDate: route?.params?.asylumStatusData?.i589SubmissionDate || '',
      filingLocation: route?.params?.asylumStatusData?.filingLocation || 'not-sure',
    };
    
    navigation.navigate('SpecialStatus', {
      onboardingData: combinedData,
    });
  };

  const handleGoBack = () => {
    navigation.goBack();
  };


  const handleEOIRLink = async () => {
    try {
      await Linking.openURL('https://acis.eoir.justice.gov/en/');
    } catch (error) {
      console.error('Could not open EOIR website:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={handleGoBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Get help"
        >
          <View style={styles.helpIcon}>
            <Text style={styles.helpText}>?</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>Step 2 of 3</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>Immigration Court Status</Text>
            <Text style={styles.subtitle}>
              Tell us about your immigration court proceedings, if any.
            </Text>
          </View>

          {/* EOIR Case Status Link - Always Visible at Top */}
          <View style={styles.alertContainer}>
            <TouchableOpacity
              style={styles.checkStatusButton}
              onPress={handleEOIRLink}
              accessibilityRole="button"
              accessibilityLabel="Check your EOIR case status online"
            >
              <View style={styles.checkStatusContent}>
                <Ionicons name="search-outline" size={20} color={Colors.primary} />
                <View style={styles.checkStatusText}>
                  <Text style={styles.checkStatusTitle}>Check your case status online</Text>
                  <Text style={styles.checkStatusSubtitle}>
                    Find your court location, next hearing date, and case status at the EOIR website
                  </Text>
                </View>
                <Ionicons name="open-outline" size={16} color={Colors.primary} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* EOIR Case Status */}
            <View style={styles.questionContainer}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionTitle}>
                  Do you have a case in Immigration Court (EOIR)?
                </Text>
                <TouchableOpacity
                  onPress={() => setShowEOIRInfo(true)}
                  style={styles.infoButton}
                  accessibilityRole="button"
                  accessibilityLabel="More information about EOIR cases"
                >
                  <Ionicons name="information-circle" size={20} color={Colors.info} />
                </TouchableOpacity>
              </View>

              <Controller
                control={control}
                name="hasCase"
                rules={{ required: 'Please select an option' }}
                render={({ field: { onChange, value } }) => (
                  <Dropdown
                    placeholder="Select option"
                    options={[
                      { label: 'Yes, I have an upcoming hearing', value: 'yes' },
                      { label: 'The court ordered me REMOVED', value: 'removed' },
                      { label: 'The court CLOSED my case', value: 'closed' },
                      { label: 'No', value: 'no' },
                    ]}
                    value={value}
                    onSelect={onChange}
                    error={errors.hasCase?.message}
                    containerStyle={styles.inputContainer}
                  />
                )}
              />
              
              {errors.hasCase && (
                <Text style={styles.errorText}>{errors.hasCase.message}</Text>
              )}
            </View>

            {/* Conditional Fields for EOIR Cases */}
            {hasCase === 'yes' && (
              <>
                <View style={styles.questionContainer}>
                  <View style={styles.questionHeader}>
                    <Text style={styles.questionTitle}>
                      When is your next court hearing?
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowCourtHearingInfo(true)}
                      style={styles.infoButton}
                      accessibilityRole="button"
                      accessibilityLabel="More information about court hearings"
                    >
                      <Ionicons name="information-circle" size={20} color={Colors.info} />
                    </TouchableOpacity>
                  </View>
                  <Controller
                    control={control}
                    name="nextHearingDate"
                    render={({ field: { onChange, value } }) => (
                      <DateDropdown
                        label="Next Hearing Date (Optional)"
                        value={value || undefined}
                        onDateChange={onChange}
                        placeholder={{
                          month: 'Month',
                          day: 'Day',
                          year: 'Year'
                        }}
                        minimumDate={new Date()}
                        yearRange={{ start: 2024, end: 2030 }}
                        error={errors.nextHearingDate?.message}
                        containerStyle={styles.inputContainer}
                        required={false}
                      />
                    )}
                  />
                </View>

                <View style={styles.questionContainer}>
                  <View style={styles.questionHeader}>
                    <Text style={styles.questionTitle}>
                      Which court is handling your case?
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowAssignedCourtInfo(true)}
                      style={styles.infoButton}
                      accessibilityRole="button"
                      accessibilityLabel="More information about assigned courts"
                    >
                      <Ionicons name="information-circle" size={20} color={Colors.info} />
                    </TouchableOpacity>
                  </View>
                  <Controller
                    control={control}
                    name="assignedCourt"
                    render={({ field: { onChange, value } }) => (
                      <Dropdown
                        label="Court Name (Optional)"
                        value={value || ''}
                        onSelect={(selectedValue) => handleCourtSelection(selectedValue, onChange)}
                        options={getCourtOptions()}
                        placeholder="Select your assigned immigration court"
                        error={errors.assignedCourt?.message}
                        containerStyle={styles.inputContainer}
                      />
                    )}
                  />

                  {/* Change of Venue and Judge Data Information */}
                  <View style={styles.linkButtonsContainer}>
                    <TouchableOpacity
                      style={[styles.checkStatusButton, styles.infoLinkButton]}
                      onPress={() => setShowChangeVenueInfo(true)}
                      accessibilityRole="button"
                    >
                      <View style={styles.checkStatusContent}>
                        <Ionicons name="swap-horizontal" size={20} color={Colors.primary} />
                        <View style={styles.checkStatusText}>
                          <Text style={styles.checkStatusTitle}>Need to change your court location?</Text>
                          <Text style={styles.checkStatusSubtitle}>
                            Learn about filing a Motion to Change Venue
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.checkStatusButton, styles.infoLinkButton]}
                      onPress={() => Linking.openURL('https://tracreports.org/immigration/reports/judgereports/')}
                      accessibilityRole="button"
                    >
                      <View style={styles.checkStatusContent}>
                        <Ionicons name="stats-chart" size={20} color={Colors.primary} />
                        <View style={styles.checkStatusText}>
                          <Text style={styles.checkStatusTitle}>Check immigration judge data</Text>
                          <Text style={styles.checkStatusSubtitle}>
                            View asylum grant rates and statistics by court and judge
                          </Text>
                        </View>
                        <Ionicons name="open-outline" size={16} color={Colors.primary} />
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Critical Warning for Court Cases */}
                <View style={styles.alertContainer}>
                  <Alert
                    variant="warning"
                    title="Critical: Court Proceedings"
                    message="You are in Immigration Court proceedings. You MUST attend all hearings. Failure to appear will result in an automatic deportation order. Legal representation is strongly recommended."
                  />
                </View>
              </>
            )}

            {/* Removal Order Information */}
            {hasCase === 'removed' && (
              <View style={styles.alertContainer}>
                <View style={styles.urgentAlertBox}>
                  <View style={styles.urgentAlertHeader}>
                    <Ionicons name="warning" size={24} color="#F57C00" />
                    <Text style={styles.urgentAlertTitle}>URGENT: Removal Order</Text>
                  </View>
                  <Text style={styles.urgentAlertMessage}>
                    If the immigration judge has ordered you removed (deported), contact an attorney and file for appeal immediately. You have 30 days to appeal this decision.
                  </Text>

                  <TouchableOpacity
                    style={styles.urgentActionButton}
                    onPress={() => Linking.openURL('https://www.justice.gov/eoir/file/eoir26/dl')}
                    accessibilityRole="button"
                  >
                    <View style={styles.urgentActionContent}>
                      <Ionicons name="document-text" size={20} color={Colors.white} />
                      <Text style={styles.urgentActionText}>File Notice of Appeal (Form EOIR-26)</Text>
                      <Ionicons name="open-outline" size={16} color={Colors.white} />
                    </View>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.checkStatusButton, styles.secondaryLinkButton]}
                  onPress={() => Linking.openURL('https://www.justice.gov/eoir/page/file/1480776/dl')}
                  accessibilityRole="button"
                >
                  <View style={styles.checkStatusContent}>
                    <Ionicons name="refresh" size={20} color={Colors.primary} />
                    <View style={styles.checkStatusText}>
                      <Text style={styles.checkStatusTitle}>Motion to Reopen (if you missed hearing)</Text>
                      <Text style={styles.checkStatusSubtitle}>
                        File within 180 days for exceptional circumstances
                      </Text>
                    </View>
                    <Ionicons name="open-outline" size={16} color={Colors.primary} />
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* Case Closed Information */}
            {hasCase === 'closed' && (
              <View style={styles.alertContainer}>
                <Alert
                  variant="success"
                  title="Case Closed"
                  message="Your case is not currently in immigration court proceedings. This means you are not currently in removal proceedings. You may be able to file for asylum through the affirmative process with USCIS if eligible."
                />
              </View>
            )}

            {/* Information for Non-Court Cases */}
            {hasCase === 'no' && (
              <View style={styles.alertContainer}>
                <Alert
                  variant="info"
                  title="No Court Proceedings"
                  message="You are not currently in Immigration Court proceedings. This means you can file for asylum through the affirmative process with USCIS if you haven't already."
                />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Button */}
      <View style={styles.buttonContainer}>
        <Button
          title="Continue"
          onPress={handleSubmit(handleContinue)}
          disabled={!isValid}
          style={styles.continueButton}
        />
      </View>

      {/* Information Modals */}
      
      {/* EOIR Info Modal */}
      <Modal
        visible={showEOIRInfo}
        onClose={() => setShowEOIRInfo(false)}
        title="EOIR Case Information"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>
            <Text style={styles.bold}>What is EOIR?</Text>{'\n\n'}
            EOIR stands for Executive Office for Immigration Review. This is the system that handles Immigration Court cases.{'\n\n'}
            <Text style={styles.bold}>Do you have a case if:</Text>{'\n\n'}
            • You received a Notice to Appear (NTA) in Immigration Court{'\n'}
            • You were placed in removal proceedings{'\n'}
            • You have an A-number and court case number{'\n'}
            • You've been to Immigration Court before{'\n\n'}
            <Text style={styles.bold}>How to check your case status:</Text>{'\n\n'}
            If you have an A-number (Alien Registration Number), you can check your case status online at the EOIR website.{'\n\n'}
            <Text style={styles.bold}>If you're not sure:</Text>{'\n\n'}
            Check if you have any court documents, NTA, or ask your attorney.
          </Text>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={handleEOIRLink}
            accessibilityRole="button"
            accessibilityLabel="Visit EOIR case lookup website"
          >
            <Ionicons name="globe-outline" size={20} color={Colors.primary} style={styles.linkIcon} />
            <Text style={styles.linkText}>Check Your Case at EOIR Portal</Text>
            <Ionicons name="open-outline" size={16} color={Colors.primary} />
          </TouchableOpacity>

          <View style={styles.instructionBox}>
            <Text style={styles.instructionTitle}>To check your case:</Text>
            <Text style={styles.instructionText}>
              1. Click the link above to visit the EOIR website{'\n'}
              2. Enter your A-number (Alien Registration Number){'\n'}
              3. View your case details and hearing information
            </Text>
          </View>
        </View>
      </Modal>

      {/* Court Hearing Info Modal */}
      <Modal
        visible={showCourtHearingInfo}
        onClose={() => setShowCourtHearingInfo(false)}
        title="Court Hearing Information"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>
            <Text style={styles.bold}>When is your next hearing?</Text>{'\n\n'}
            This is the date of your next scheduled appearance in Immigration Court.{'\n\n'}
            <Text style={styles.bold}>Why this is critical:</Text>{'\n\n'}
            • You MUST attend this hearing{'\n'}
            • Failure to appear = automatic deportation order{'\n'}
            • This date determines your timeline{'\n'}
            • You need to prepare for this hearing{'\n\n'}
            <Text style={styles.bold}>If you don't know the date:</Text>{'\n\n'}
            Check your court documents, ask your attorney, or check the EOIR portal. Do not miss this hearing!
          </Text>
        </View>
      </Modal>

      {/* Assigned Court Info Modal */}
      <Modal
        visible={showAssignedCourtInfo}
        onClose={() => setShowAssignedCourtInfo(false)}
        title="Assigned Court Information"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>
            <Text style={styles.bold}>Which court is handling your case?</Text>{'\n\n'}
            This is the specific Immigration Court where your case is being heard.{'\n\n'}
            <Text style={styles.bold}>How to find this:</Text>{'\n\n'}
            • Check your Notice to Appear (NTA){'\n'}
            • Look at court documents you received{'\n'}
            • Ask your attorney{'\n'}
            • Check the EOIR portal online{'\n\n'}
            <Text style={styles.bold}>Common court names:</Text>{'\n\n'}
            • [City] Immigration Court{'\n'}
            • [State] Immigration Court{'\n'}
            • [City] Federal Building{'\n\n'}
            <Text style={styles.bold}>Why this matters:</Text>{'\n\n'}
            You need to know which court to go to for your hearings and where to file documents.{'\n\n'}
            <Text style={styles.bold}>Changing Venue:</Text>{'\n\n'}
            If you need to change your court location, you must file a Motion to Change Venue with your current court. This is typically done for hardship reasons (medical, family, work).{'\n\n'}
            <Text style={styles.bold}>If Your Hearing Has Passed:</Text>{'\n\n'}
            If you missed a hearing, you may be able to file a Motion to Reopen or Motion to Reconsider within 30 days. Contact an attorney immediately as this is time-sensitive.
          </Text>
        </View>
      </Modal>

      {/* Change of Venue Info Modal */}
      <Modal
        visible={showChangeVenueInfo}
        onClose={() => setShowChangeVenueInfo(false)}
        title="Motion to Change Venue"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>
            <Text style={styles.bold}>Have you been assigned to an immigration court far away from you?</Text>{'\n\n'}
            You can apply to move your case to a different court location by filing a Motion to Change Venue.{'\n\n'}
            <Text style={styles.bold}>Common reasons for changing venue:</Text>{'\n\n'}
            • You moved to a different city or state{'\n'}
            • Medical hardship or health issues{'\n'}
            • Family circumstances{'\n'}
            • Work or employment relocation{'\n'}
            • Financial hardship for travel{'\n\n'}
            <Text style={styles.bold}>How to file:</Text>{'\n\n'}
            You must file a Motion to Change Venue with your current immigration court. The motion should explain your reasons and provide supporting documentation.{'\n\n'}
            <Text style={styles.bold}>Important note:</Text>{'\n\n'}
            Some immigration courts and judges are more sympathetic to asylum seekers than others. Before requesting a change, you may want to check asylum grant rates for different courts and judges.
          </Text>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => Linking.openURL('https://www.justice.gov/eoir/page/file/1480756/dl')}
            accessibilityRole="button"
          >
            <Ionicons name="document-text" size={20} color={Colors.primary} style={styles.linkIcon} />
            <Text style={styles.linkText}>Download Motion to Change Venue Form</Text>
            <Ionicons name="open-outline" size={16} color={Colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.linkButton, { marginTop: 8 }]}
            onPress={() => Linking.openURL('https://tracreports.org/immigration/reports/judgereports/')}
            accessibilityRole="button"
          >
            <Ionicons name="stats-chart" size={20} color={Colors.primary} style={styles.linkIcon} />
            <Text style={styles.linkText}>View Immigration Judge Statistics</Text>
            <Ionicons name="open-outline" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Court Location Selection Modal (for cities with multiple courts) */}
      <Modal
        visible={showCourtLocationModal}
        onClose={() => {
          setShowCourtLocationModal(false);
          setSelectedCityKey(null);
        }}
        title="Select Court Location"
        size="large"
      >
        <>
          {selectedCityKey ? (
            <>
            
              <Text style={[styles.modalText, { marginBottom: 16 }]}>
                <Text style={styles.bold}>{selectedCityKey} has multiple immigration court locations.</Text>{'\n\n'}
                Please select which location your case is assigned to:
              </Text>

              {getCourtLocationOptions(selectedCityKey).map((court) => (
                <TouchableOpacity
                  key={court.value}
                  style={[styles.nycCourtOption, { marginBottom: 12 }]}
                  onPress={() => handleCourtLocationSelection(court.value)}
                  accessibilityRole="button"
                >
                  <View style={styles.nycCourtContent}>
                    <Ionicons name="business" size={24} color={Colors.primary} />
                    <View style={styles.nycCourtText}>
                      <Text style={styles.nycCourtTitle}>{court.label}</Text>
                      <Text style={styles.nycCourtAddress}>{court.address}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
                  </View>
                </TouchableOpacity>
              ))}

              <View style={[styles.instructionBox, { marginTop: 8 }]}>
                <Text style={styles.instructionTitle}>Not sure which location?</Text>
                <Text style={styles.instructionText}>
                  Check your Notice to Appear (NTA) or court documents for the specific address.
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.modalText}>Loading court locations...</Text>
          )}
        </>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '500',
  },
  helpIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpText: {
    fontSize: 16,
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  progressText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  titleSection: {
    marginBottom: 32,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  form: {
    flex: 1,
  },
  questionContainer: {
    marginBottom: 32,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  questionTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  infoButton: {
    padding: 4,
  },
  infoButtonText: {
    fontSize: 18,
  },
  inputContainer: {
    marginBottom: 16,
  },
  alertContainer: {
    marginTop: 8,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: 8,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  continueButton: {
    backgroundColor: Colors.primaryDark,
  },
  // Modal styles
  modalContent: {
    padding: 16,
  },
  modalText: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '600',
  },

  // EOIR Link Button Styles
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
  },
  linkIcon: {
    marginRight: 8,
  },
  linkText: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
    marginRight: 8,
    flex: 1,
    textAlign: 'center',
  },

  // Instruction Box Styles
  instructionBox: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
  },
  instructionTitle: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  instructionText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 18,
  },

  // Check Status Button (for "No" option)
  checkStatusButton: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    backgroundColor: Colors.background,
  },
  checkStatusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  checkStatusText: {
    flex: 1,
    marginHorizontal: 12,
  },
  checkStatusTitle: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 2,
  },
  checkStatusSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 16,
  },

  // New Button Styles
  linkButtonsContainer: {
    marginTop: 12,
    gap: 8,
  },
  secondaryLinkButton: {
    marginTop: 8,
  },
  infoLinkButton: {
    backgroundColor: Colors.surface,
    marginTop: 8,
  },

  // Urgent Alert Box Styles
  urgentAlertBox: {
    backgroundColor: '#FFF8E1', // Soft amber/yellow background
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FFB74D', // Soft orange border
  },
  urgentAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  urgentAlertTitle: {
    ...Typography.body,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginLeft: 8,
  },
  urgentAlertMessage: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: 16,
  },
  urgentActionButton: {
    backgroundColor: Colors.primary, // Use primary green instead of red
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  urgentActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentActionText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: '600',
    marginHorizontal: 8,
    flex: 1,
    textAlign: 'center',
  },

  // NYC Court Selection Styles
  nycCourtOption: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    marginTop: 12,
    backgroundColor: Colors.surface,
  },
  nycCourtContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  nycCourtText: {
    flex: 1,
    marginHorizontal: 12,
  },
  nycCourtTitle: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  nycCourtAddress: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});

export default ImmigrationStatusScreen;
