import React, { useState, useEffect } from 'react';
import type { FormData } from './types';
import Step1_InitialInfo from './components/steps/Step1_PhoneNumber';
import Step2_SmsVerification from './components/steps/Step2_SmsVerification';
import Step2_PersonalInfo from './components/steps/Step2_PersonalInfo';
import Step3_LocationInfo from './components/steps/Step3_LocationInfo';
import Step3_LicenseImage from './components/steps/Step3_LicenseImage';
import Step4_VehicleCardImage from './components/steps/Step4_VehicleCardImage';
import Step5_VehicleInfo from './components/steps/Step5_VehicleInfo';
import Step6_VehicleOwnership from './components/steps/Step6_VehicleOwnership';
import Step7_IdentityVerification from './components/steps/Step7_IdentityVerification';
import Step8_Confirmation from './components/steps/Step8_Confirmation';
import StepNavigator from './components/ui/StepNavigator';
import MapSelectionPage from './components/pages/MapSelectionPage';
import StepIndicator from './components/ui/StepIndicator'; // New import
import SuccessPage from './components/pages/SuccessPage';
import { VEHICLE_MANUFACTURERS, VEHICLE_MODELS, VEHICLE_YEARS, VEHICLE_COLORS, isPersianLeapYear, IRANIAN_MANUFACTURERS, GREGORIAN_VEHICLE_YEARS } from './constants';
import WelcomePage from './components/pages/WelcomePage';
import ReviewAuth_PhoneNumber from './components/steps/ReviewAuth_PhoneNumber';
import RegistrationGuidePage from './components/ui/RegistrationGuideModal';
import ReadOnlyMapPage from './components/pages/ReadOnlyMapPage';
import DownloadAppPage from './components/pages/DownloadAppPage';
import AlreadyRegisteredPage from './components/pages/AlreadyRegisteredPage';
import NotRegisteredYetPage from './components/pages/NotRegisteredYetPage';
// FIX: Changed to a named import to resolve a module resolution error. The corresponding component file was also updated.
import { LandingPage } from './components/pages/LandingPage';
import AboutTrtPage from './components/pages/AboutTrtPage';
import AppHeader from './components/ui/AppHeader';
import ContactUsPage from './components/pages/ContactUsPage';
import PassengerWelcomePage from './components/pages/PassengerWelcomePage';
import PassengerDownloadAppPage from './components/pages/PassengerDownloadAppPage';
import ComingSoonPage from './components/pages/ComingSoonPage';


const TOTAL_STEPS = 9; // 2 initial steps + 7 indicator steps
const INDICATOR_STEPS = 7;

const stepTitles = [
  'اطلاعات فردی',
  'اطلاعات مکانی',
  'گواهی نامه',
  'مالکیت خودرو',
  'کارت خودرو',
  'اطلاعات خودرو',
  'احراز هویت'
];

type Screen = 
  | 'landing' 
  | 'welcome' 
  | 'form' 
  | 'guide' 
  | 'approved_driver_options' 
  | 'already_registered' 
  | 'not_registered_yet' 
  | 'about_trt' 
  | 'contact' 
  | 'passenger_welcome'
  | 'success'
  | 'download_driver'
  | 'download_passenger'
  | 'coming_soon';

interface MapConfirmPayload {
    location: { lat: number; lng: number };
    address?: string;
}

function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [prevScreen, setPrevScreen] = useState<Screen>('landing');
  const [step, setStep] = useState(1);
  const [mapViewFor, setMapViewFor] = useState<'driver' | 'owner' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [originalPhoneNumberOnEdit, setOriginalPhoneNumberOnEdit] = useState<string | null>(null);
  const [isReviewAuthFlow, setIsReviewAuthFlow] = useState(false);
  const [viewOnlyLocation, setViewOnlyLocation] = useState<{lat: number, lng: number} | null>(null);
  const [originalFormDataOnReview, setOriginalFormDataOnReview] = useState<FormData | null>(null);
  const [isDriverApproved, setIsDriverApproved] = useState(false); // Simulates if user has a complete, approved registration
  const [smsCodeError, setSmsCodeError] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [hasChangesDuringEdit, setHasChangesDuringEdit] = useState(false);
  const [formDataSnapshotOnEdit, setFormDataSnapshotOnEdit] = useState<FormData | null>(null);
  const [reviewOrigin, setReviewOrigin] = useState<'welcome' | 'submission' | null>(null);
  const [isReviewAuthenticated, setIsReviewAuthenticated] = useState(false);
  const [guideReturnTo, setGuideReturnTo] = useState<'welcome' | 'not_registered_yet'>('welcome');
  const [verifiedPhoneNumberOnAuthFail, setVerifiedPhoneNumberOnAuthFail] = useState<string | null>(null);
  const [comingSoonTitle, setComingSoonTitle] = useState<string>('');
  const [formData, setFormData] = useState<FormData>({
    phoneNumber: '',
    nationalId: '',
    city: '',
    firstName: '',
    lastName: '',
    fatherName: '',
    birthCertId: '',
    dobDay: '',
    dobMonth: '',
    dobYear: '',
    address: '',
    mapDerivedAddress: '',
    location: { lat: null, lng: null },
    licenseUploadType: 'license',
    licenseImages: { front: null, back: null },
    licenseReceiptImage: null,
    vehicleCardUploadType: 'card',
    vehicleCardImages: { front: null, back: null },
    vehicleGreenPaperImage: null,
    plateType: 'ملی- شخصی',
    vehicleManufacturer: VEHICLE_MANUFACTURERS[0],
    vehicleModel: VEHICLE_MODELS[VEHICLE_MANUFACTURERS[0]][0],
    vehicleYear: VEHICLE_YEARS[0],
    vehicleColor: VEHICLE_COLORS[0],
    vin: '',
    insuranceId: '',
    isOwner: 'yes',
    ownerFirstName: '',
    ownerLastName: '',
    ownerFatherName: '',
    ownerNationalId: '',
    ownerAddress: '',
    ownerMapDerivedAddress: '',
    ownerLocation: { lat: null, lng: null },
    identityImage: null,
    platePart1: '11',
    platePart2: 'الف',
    platePart3: '100',
    platePart4: '10',
    referralCode: '',
    smsCode: '',
  });

  useEffect(() => {
    // Clear the error message when the user starts typing a new code
    if (smsCodeError && formData.smsCode.length < 6) {
      setSmsCodeError(null);
    }
    
    // For this demo, the correct code is hardcoded as '123456'.
    // In a real application, this code should be verified with a backend service.
    // Auto-advance on correct SMS code, show error on incorrect.
    if (step === 2 && formData.smsCode.length === 6) {
      if (formData.smsCode === '123456') {
        setSmsCodeError(null);
        // A small delay can provide better UX, letting the user see the last digit entered.
        const timer = setTimeout(() => {
          handleNext();
        }, 100);
        return () => clearTimeout(timer); // Cleanup timer on re-render
      } else {
        setSmsCodeError('کد وارد شده نادرست است.');
      }
    }
  }, [formData.smsCode, step, smsCodeError]);

  // Effect to start the timer when reaching the SMS step
  useEffect(() => {
    if (step === 2) {
      setIsTimerActive(true);
      setTimerSeconds(120);
    } else {
      // Stop the timer if we navigate away from the SMS step
      setIsTimerActive(false);
    }
  }, [step]);

  // Effect for the countdown logic
  useEffect(() => {
    let interval: number | undefined;
    if (isTimerActive && timerSeconds > 0) {
      interval = window.setInterval(() => {
        setTimerSeconds((prevSeconds) => prevSeconds - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerActive(false);
    }
    
    // Cleanup
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTimerActive, timerSeconds]);

  useEffect(() => {
    // This effect sets the baseline data for comparison on the review page.
    // It should only run when the user first lands on the review page.
    if (step === TOTAL_STEPS + 1 && !isEditing && !originalFormDataOnReview) {
      // Using a deep copy to prevent any reference issues.
      setOriginalFormDataOnReview(JSON.parse(JSON.stringify(formData)));
    } else if (step !== TOTAL_STEPS + 1) {
        // If we navigate away from the review page (not by editing), clear the original data.
        // This handles cases like starting a new registration.
        if (!isEditing) {
            setOriginalFormDataOnReview(null);
        }
    }
  }, [step, isEditing, originalFormDataOnReview, formData]);

  useEffect(() => {
    // This effect intelligently tracks if any data has changed during an edit session.
    // It compares the current form state to the snapshot taken when editing began.
    if (isEditing && formDataSnapshotOnEdit) {
        const hasChanged = JSON.stringify(formData) !== JSON.stringify(formDataSnapshotOnEdit);
        setHasChangesDuringEdit(hasChanged);
    }
  }, [formData, isEditing, formDataSnapshotOnEdit]);

  const nextStep = () => setStep((prev) => (prev < TOTAL_STEPS + 1 ? prev + 1 : prev));
  
  const prevStep = () => {
    if (isReviewAuthFlow) {
        setScreen('welcome');
        return;
    }
    
    if (step > 1) {
      setStep((prev) => prev - 1);
    } else {
      setScreen('welcome');
    }
  };
  
  const openMap = (forWho: 'driver' | 'owner') => setMapViewFor(forWho);
  const closeMap = () => setMapViewFor(null);
  
  const handleShowLocation = (location: {lat: number | null, lng: number | null}) => {
      if (location.lat && location.lng) {
          setViewOnlyLocation({lat: location.lat, lng: location.lng});
      }
  };
  const handleCloseLocationViewer = () => {
      setViewOnlyLocation(null);
  };

  const editStep = (stepNumber: number) => {
    // If we're starting to edit the first step, store the current phone number
    if (stepNumber === 1) {
      setOriginalPhoneNumberOnEdit(formData.phoneNumber);
    }
    // Create a snapshot of the current data to compare against for changes.
    setFormDataSnapshotOnEdit(JSON.parse(JSON.stringify(formData)));
    setHasChangesDuringEdit(false);
    setIsEditing(true);
    setStep(stepNumber);
  };

  const handleNext = () => {
    if (isReviewAuthFlow) {
      if (step === 1) { // After phone number entry
        setFormData(prev => ({ ...prev, smsCode: '' }));
        setSmsCodeError(null);
        nextStep(); // Go to step 2 (SMS verification)
      } else if (step === 2) { // After SMS verification
        if (isDriverApproved) { // Check if they are an existing, approved user
            setIsReviewAuthenticated(true); // Set authenticated state
            setIsReviewAuthFlow(false); // End the auth flow
            setStep(TOTAL_STEPS + 1); // Go to the confirmation page
        } else {
            // User does not exist or is not approved, show "not registered yet" page
            setVerifiedPhoneNumberOnAuthFail(formData.phoneNumber); // Store the verified number
            setScreen('not_registered_yet');
        }
      }
      return;
    }

    // Special flow for starting registration after a failed review auth
    if (step === 1 && verifiedPhoneNumberOnAuthFail) {
        if (formData.phoneNumber === verifiedPhoneNumberOnAuthFail) {
            // Phone number was not changed, skip SMS verification
            setVerifiedPhoneNumberOnAuthFail(null); // Reset flow state
            setStep(3); // Go directly to personal info
            return;
        } else {
            // Phone number was changed, proceed to normal SMS verification
            setVerifiedPhoneNumberOnAuthFail(null); // Reset flow state
            setFormData(prev => ({ ...prev, smsCode: '' })); // Clear old SMS code
            setSmsCodeError(null); // Clear any old errors
            setStep(2); // Explicitly go to step 2
            return; // Stop further execution
        }
    }

    // In the main registration flow, after SMS verification, check if the driver is already approved.
    if (!isEditing && step === 2) {
      if (isDriverApproved) {
        setScreen('already_registered');
        return; // Stop further navigation
      }
    }

    if (isEditing) {
       // Special flow: If phone number was changed on step 1, go to step 2 for verification
      if (step === 1 && formData.phoneNumber !== originalPhoneNumberOnEdit) {
        setFormData(prev => ({ ...prev, smsCode: '' })); // Reset SMS code
        setSmsCodeError(null);
        setStep(2);
        // Keep isEditing true
        return; // Stop execution here for this case
      }

      // Default editing behavior: go back to summary page and enable the save button
      setStep(TOTAL_STEPS + 1); 
      setIsEditing(false);
      setHasChangesDuringEdit(false);
      setOriginalPhoneNumberOnEdit(null); // Clean up state
      setFormDataSnapshotOnEdit(null); // Clean up snapshot
    } else if (step === TOTAL_STEPS) { // If on the last step (identity verification)
      handleSubmit(); // Submit the form directly
    } else {
      nextStep();
    }
  };


  const onLocationConfirm = (payload: MapConfirmPayload) => {
    const { location, address } = payload;
    const finalAddress = address || '';

    const updater = (prev: FormData) => {
        if (mapViewFor === 'driver') {
            return { 
                ...prev, 
                location,
                mapDerivedAddress: finalAddress,
                // Only update the editable address if it's currently empty
                address: prev.address.trim() === '' ? finalAddress : prev.address,
            };
        } else if (mapViewFor === 'owner') {
            return { 
                ...prev, 
                ownerLocation: location,
                ownerMapDerivedAddress: finalAddress,
                // Same logic for owner's address
                ownerAddress: prev.ownerAddress.trim() === '' ? finalAddress : prev.ownerAddress,
            };
        }
        return prev;
    };
    setFormData(updater);
    closeMap();
  };

  const handleChange = (input: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { value } = e.target;
    
    setFormData(prevFormData => {
        let processedValue = value;

        // Helper to normalize Persian/Arabic digits to English digits
        const toEnglishDigits = (str: string): string => {
            return str.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
        };
        
        if (input === 'phoneNumber' || ['nationalId', 'ownerNationalId', 'birthCertId', 'vin', 'insuranceId'].includes(input)) {
            // Allow only numeric digits (handles both Persian and English)
            processedValue = toEnglishDigits(value).replace(/[^0-9]/g, '');
        } else if (input === 'referralCode') {
            // Allow only English letters and numbers (handles both Persian and English numbers)
            const normalized = toEnglishDigits(value);
            processedValue = normalized.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 10);
        } else if (['firstName', 'lastName', 'fatherName', 'ownerFirstName', 'ownerLastName', 'ownerFatherName'].includes(input)) {
            // Allow only Persian letters and space
            processedValue = value.replace(/[^ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء\s]/g, '');
        } else if (['address', 'ownerAddress'].includes(input)) {
            // Allow Persian letters, numbers (both), and common address characters
            processedValue = value.replace(/[^ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء\s۰-۹0-9-،,.\/]/g, '');
        }
        
        const newFormData = { ...prevFormData, [input]: processedValue };

        if (input === 'vehicleManufacturer') {
            // For vehicleManufacturer, the raw value is needed for the key lookup
            newFormData.vehicleModel = VEHICLE_MODELS[value]?.[0] || '';
            
            const wasIranian = IRANIAN_MANUFACTURERS.includes(prevFormData.vehicleManufacturer);
            const isNowIranian = IRANIAN_MANUFACTURERS.includes(value);

            if (wasIranian !== isNowIranian) {
                newFormData.vehicleYear = (isNowIranian ? VEHICLE_YEARS : GREGORIAN_VEHICLE_YEARS)[0];
            }
        }

        // Dynamic Date of Birth Day validation
        if (input === 'dobMonth' || input === 'dobYear') {
            // For dobMonth and dobYear, the raw value from select is what we need
            const month = parseInt(input === 'dobMonth' ? value : newFormData.dobMonth, 10);
            const year = parseInt(input === 'dobYear' ? value : newFormData.dobYear, 10);
            const currentDay = parseInt(newFormData.dobDay, 10);

            if (!isNaN(month) && !isNaN(year)) {
                let daysInMonth = 31;
                if (month >= 7 && month <= 11) {
                    daysInMonth = 30;
                } else if (month === 12) {
                    daysInMonth = isPersianLeapYear(year) ? 30 : 29;
                }

                if (currentDay > daysInMonth) {
                    newFormData.dobDay = ''; // Reset day if it's no longer valid
                }
            }
        }
        
        // Auto-fill birthCertId based on nationalId if dobYear >= 1368
        if (input === 'dobYear' || input === 'nationalId') {
            const year = parseInt(newFormData.dobYear, 10);
            const isAutoFillConditionMet = !isNaN(year) && year >= 1368;
            if (isAutoFillConditionMet) {
                newFormData.birthCertId = newFormData.nationalId;
            } else {
                // If the condition was previously met and is now not, clear the field.
                const prevYear = parseInt(prevFormData.dobYear, 10);
                if (!isNaN(prevYear) && prevYear >= 1368) {
                    newFormData.birthCertId = '';
                }
            }
        }

        return newFormData;
    });
  };
  
  const handleFileChange = (input: keyof FormData) => (file: string | null) => {
    setFormData(prev => {
        const newState = { ...prev, [input]: file };

        // If a new receipt is uploaded, and the previous state had license images, clear them
        if (input === 'licenseReceiptImage' && file && (prev.licenseImages.front || prev.licenseImages.back)) {
            newState.licenseImages = { front: null, back: null };
        }

        // If a new green paper is uploaded, and the previous state had card images, clear them
        if (input === 'vehicleGreenPaperImage' && file && (prev.vehicleCardImages.front || prev.vehicleCardImages.back)) {
            newState.vehicleCardImages = { front: null, back: null };
        }

        return newState;
    });
  };

  const handleLicenseFileChange = (side: 'front' | 'back') => (file: string | null) => {
    setFormData(prev => {
        const newImages = { ...prev.licenseImages, [side]: file };
        const newState = { ...prev, licenseImages: newImages };

        // If a new front or back image is uploaded, and the previous state had a receipt, clear it
        if (file && prev.licenseReceiptImage) {
            newState.licenseReceiptImage = null;
        }

        return newState;
    });
  };

  const handleVehicleCardFileChange = (side: 'front' | 'back') => (file: string | null) => {
    setFormData(prev => {
        const newImages = { ...prev.vehicleCardImages, [side]: file };
        const newState = { ...prev, vehicleCardImages: newImages };

        // If a new front or back image is uploaded, and the previous state had a green paper, clear it
        if (file && prev.vehicleGreenPaperImage) {
            newState.vehicleGreenPaperImage = null;
        }

        return newState;
    });
  };
  
  const handleRadioChange = (input: keyof FormData) => (value: string) => {
      setFormData(prev => {
        const newState = { ...prev, [input]: value };
        // Logic to clear images when switching types, but only after a *new* image is uploaded for the other type
        if (input === 'licenseUploadType') {
            if (value === 'receipt' && (newState.licenseImages.front || newState.licenseImages.back)) {
                // Don't clear immediately, wait for receipt upload
            } else if (value === 'license' && newState.licenseReceiptImage) {
                // Don't clear immediately, wait for license upload
            }
        }
        if (input === 'vehicleCardUploadType') {
           if (value === 'greenPaper' && (newState.vehicleCardImages.front || newState.vehicleCardImages.back)) {
                // Don't clear immediately
           } else if (value === 'card' && newState.vehicleGreenPaperImage) {
                // Don't clear immediately
           }
        }
        return newState;
      });
  };

  const handleSubmit = () => {
    // In a real application, you would send data to a server here.
    console.log("Form Submitted:", formData);
    // After successful submission, the current data becomes the new "original" baseline.
    // A deep copy ensures the new baseline is a snapshot, not a reference.
    setOriginalFormDataOnReview(JSON.parse(JSON.stringify(formData)));
    setReviewOrigin('submission');
    setScreen('success');
    setIsDriverApproved(true); // Simulate driver is now approved for future logins.
    setIsReviewAuthenticated(true); // Authenticate them upon submission
  };

  const handleResendSms = () => {
    // In a real app, this would also trigger a new SMS to be sent.
    setFormData(prev => ({ ...prev, smsCode: '' }));
    setSmsCodeError(null);
    setTimerSeconds(120);
    setIsTimerActive(true);
  };
  
  const handleStartRegister = () => {
    setOriginalFormDataOnReview(null); // Clear the baseline for a completely new registration
    setIsReviewAuthFlow(false);
    setIsReviewAuthenticated(false); // Reset authentication on new registration
    setScreen('form');
    setStep(1);
  };

  const handleStartRegistrationAfterFail = () => {
    setOriginalFormDataOnReview(null);
    setIsReviewAuthFlow(false);
    setIsReviewAuthenticated(false);
    // When starting registration after a fail, reuse the phone number
    setFormData(prev => ({...prev, phoneNumber: verifiedPhoneNumberOnAuthFail || ''}));
    setScreen('form');
    setStep(1);
    // Note: verifiedPhoneNumberOnAuthFail is already set and will control the flow logic.
  };

  const handleStartReview = () => {
    setReviewOrigin('welcome'); // Set the origin
    if (isReviewAuthenticated) {
        setScreen('form');
        setStep(TOTAL_STEPS + 1); // Go directly to confirmation page
    } else {
        setOriginalFormDataOnReview(null); // Clear the baseline to start a fresh review session
        setIsReviewAuthFlow(true);
        // Clear only the fields needed for auth, leaving the rest of the form data
        // so it's available on the review screen.
        setFormData(prev => ({ ...prev, phoneNumber: '', smsCode: ''}));
        setScreen('form');
        setStep(1);
    }
  };

  const handleReviewFromSuccess = () => {
    setScreen('form');
    setStep(TOTAL_STEPS + 1); // Go directly to the confirmation page
    // The current (just submitted) data is now the baseline for the next review session.
    setOriginalFormDataOnReview(formData);
    setReviewOrigin('submission');
  };

  const handleGoToDownload = (type: 'driver' | 'passenger') => {
      setPrevScreen(screen);
      setScreen(type === 'driver' ? 'download_driver' : 'download_passenger');
  };
  
  const handleGoBack = () => {
      setScreen(prevScreen);
  };
  
  const handleReturnToSuccess = () => {
    setScreen('success');
  };
  
  const handleReviewFromApproved = () => {
    setScreen('form');
    setIsReviewAuthFlow(false);
    setStep(TOTAL_STEPS + 1);
    setOriginalFormDataOnReview(formData);
    setReviewOrigin('welcome');
  };

  const handleReturnToWelcome = () => {
    setScreen('welcome');
    setStep(1);
  };

  const handleShowGuide = (from: 'welcome' | 'not_registered_yet') => {
    setGuideReturnTo(from);
    setScreen('guide');
  };

  const handleBackFromGuide = () => {
    setScreen(guideReturnTo);
  };

  const handleGoHome = () => {
    setScreen('landing');
    setPrevScreen('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToRegister = () => {
    setScreen('welcome');
    setPrevScreen('landing');
  };

  const handleGoToAbout = () => {
    setPrevScreen(screen);
    setScreen('about_trt');
  };
  
  const handleGoToContact = () => {
    setPrevScreen(screen);
    setScreen('contact');
  };

  const handleGoToPassengerWelcome = () => {
    setPrevScreen(screen);
    setScreen('passenger_welcome');
  };
  
  const handleGoToComingSoon = (title: string) => {
    setComingSoonTitle(title);
    setPrevScreen(screen);
    setScreen('coming_soon');
  };

  if (viewOnlyLocation) {
      return <ReadOnlyMapPage location={viewOnlyLocation} onCancel={handleCloseLocationViewer} />;
  }
  
  if (mapViewFor) {
      return (
         <div className="bg-slate-100 h-screen flex flex-col items-center p-4">
            <div className={`w-full max-w-md mx-auto bg-white rounded-xl shadow-lg transition-all duration-500 flex flex-col flex-grow`}>
                 <MapSelectionPage onConfirm={onLocationConfirm} onCancel={closeMap} />
            </div>
        </div>
      );
  }

  let isNextDisabled = false;
  if (isReviewAuthFlow || !!verifiedPhoneNumberOnAuthFail) {
    if (step === 1) {
      isNextDisabled = formData.phoneNumber.trim().length !== 11;
    } else if (step === 2) {
      isNextDisabled = formData.smsCode.length < 6;
    }
  } else if (step === 1) {
    isNextDisabled = formData.phoneNumber.trim().length !== 11;
  } else if (step === 2) {
    // The form auto-advances on correct code. The button should remain disabled otherwise.
    isNextDisabled = formData.smsCode !== '123456';
  } else if (step === 3) {
    const isOldEnoughForCertId = formData.dobYear && parseInt(formData.dobYear, 10) < 1368;
    isNextDisabled = 
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.fatherName.trim() ||
      !formData.nationalId.trim() ||
      formData.nationalId.trim().length !== 10 ||
      (isOldEnoughForCertId && !formData.birthCertId.trim()) ||
      !formData.dobDay ||
      !formData.dobMonth ||
      !formData.dobYear;
  } else if (step === 4) {
    isNextDisabled =
      formData.city === '' ||
      !formData.address.trim() ||
      !formData.location.lat;
  } else if (step === 5) {
    if (formData.licenseUploadType === 'license') {
        isNextDisabled = !formData.licenseImages.front || !formData.licenseImages.back;
    } else {
        isNextDisabled = !formData.licenseReceiptImage;
    }
  } else if (step === 6) {
    if (formData.isOwner === '') {
        isNextDisabled = true;
    } else if (formData.isOwner === 'no') {
        isNextDisabled =
            !formData.ownerFirstName.trim() ||
            !formData.ownerLastName.trim() ||
            !formData.ownerNationalId.trim() ||
            formData.ownerNationalId.trim().length !== 10 ||
            !formData.ownerAddress.trim() ||
            !formData.ownerLocation.lat;
    }
  } else if (step === 7) {
    if (formData.vehicleCardUploadType === 'card') {
        isNextDisabled = !formData.vehicleCardImages.front || !formData.vehicleCardImages.back;
    } else {
        isNextDisabled = !formData.vehicleGreenPaperImage;
    }
  } else if (step === 8) {
    isNextDisabled = 
        !formData.plateType ||
        !formData.vehicleManufacturer ||
        !formData.vehicleModel ||
        !formData.vehicleYear ||
        !formData.vehicleColor ||
        !formData.vin.trim() ||
        formData.vin.trim().length !== 17 ||
        !formData.insuranceId.trim() ||
        formData.insuranceId.trim().length !== 11;
  } else if (step === 9) {
    isNextDisabled = !formData.identityImage;
  }

  const renderFormStep = () => {
    if (isReviewAuthFlow) {
      switch (step) {
        case 1:
          return <ReviewAuth_PhoneNumber formData={formData} handleChange={handleChange} />;
        case 2:
          return <Step2_SmsVerification formData={formData} handleChange={handleChange} prevStep={prevStep} onResend={handleResendSms} timerSeconds={timerSeconds} isTimerActive={isTimerActive} />;
        default:
          return <div>مرحله نامعتبر</div>;
      }
    }

    switch (step) {
      case 1:
        const isPhoneNumberReadOnly = !!verifiedPhoneNumberOnAuthFail && formData.phoneNumber === verifiedPhoneNumberOnAuthFail;
        return <Step1_InitialInfo formData={formData} handleChange={handleChange} isPhoneNumberReadOnly={isPhoneNumberReadOnly}/>;
      case 2:
        return <Step2_SmsVerification formData={formData} handleChange={handleChange} prevStep={prevStep} onResend={handleResendSms} timerSeconds={timerSeconds} isTimerActive={isTimerActive} />;
      case 3:
        return <Step2_PersonalInfo formData={formData} handleChange={handleChange} />;
      case 4:
        return <Step3_LocationInfo formData={formData} handleChange={handleChange} onSelectLocation={() => openMap('driver')} />;
      case 5:
        return <Step3_LicenseImage 
                    licenseUploadType={formData.licenseUploadType as 'license' | 'receipt'} 
                    licenseImages={formData.licenseImages} 
                    licenseReceiptImage={formData.licenseReceiptImage} 
                    onTypeChange={handleRadioChange('licenseUploadType') as (value: 'license' | 'receipt') => void} 
                    onLicenseFileChange={handleLicenseFileChange} 
                    onReceiptFileChange={handleFileChange('licenseReceiptImage')} 
                />;
      case 6:
        return <Step6_VehicleOwnership formData={formData} handleRadioChange={handleRadioChange('isOwner')} handleChange={handleChange} onSelectOwnerLocation={() => openMap('owner')} />;
      case 7:
        return <Step4_VehicleCardImage 
                    vehicleCardUploadType={formData.vehicleCardUploadType as 'card' | 'greenPaper'}
                    vehicleCardImages={formData.vehicleCardImages}
                    vehicleGreenPaperImage={formData.vehicleGreenPaperImage}
                    onTypeChange={handleRadioChange('vehicleCardUploadType') as (value: 'card' | 'greenPaper') => void}
                    onCardFileChange={handleVehicleCardFileChange}
                    onGreenPaperFileChange={handleFileChange('vehicleGreenPaperImage')}
                />;
      case 8:
        return <Step5_VehicleInfo formData={formData} handleChange={handleChange} />;
      case 9:
        return <Step7_IdentityVerification identityImage={formData.identityImage} handleFileChange={handleFileChange('identityImage')} />;
      case TOTAL_STEPS + 1:
        const isFormUnchanged = !originalFormDataOnReview || JSON.stringify(formData) === JSON.stringify(originalFormDataOnReview);
        const backHandler = reviewOrigin === 'welcome' ? handleReturnToWelcome : handleReturnToSuccess;
        return <Step8_Confirmation formData={formData} onEdit={editStep} onSubmit={handleSubmit} isSubmitDisabled={isFormUnchanged} onShowLocation={handleShowLocation} originalData={originalFormDataOnReview} onBack={backHandler} />;
      default:
        return <div>مرحله نامعتبر</div>;
    }
  };
  
  const renderScreen = () => {
    switch (screen) {
      case 'landing':
        return <LandingPage onStartRegistration={handleGoToRegister} onDownloadApp={handleGoToDownload} onGoToPassengerApp={handleGoToPassengerWelcome} onGoHome={handleGoHome} onGoToComingSoon={handleGoToComingSoon} />;
      case 'about_trt':
        return <AboutTrtPage />;
      case 'contact':
        return <ContactUsPage />;
       case 'passenger_welcome':
        return <PassengerWelcomePage onBack={handleGoHome} onGoHome={handleGoHome} onGoToDownload={() => handleGoToDownload('passenger')} />;
      case 'welcome':
        return <WelcomePage onRegister={handleStartRegister} onReview={handleStartReview} onShowGuide={() => handleShowGuide('welcome')} onGoHome={handleGoHome} />;
      case 'guide':
        return <RegistrationGuidePage onBack={handleBackFromGuide} onGoToDownload={() => handleGoToDownload('driver')} />;
      case 'download_driver':
        return <DownloadAppPage onBack={handleGoBack} />;
      case 'download_passenger':
        return <PassengerDownloadAppPage onBack={handleGoBack} onGoToPWA={handleGoToPassengerWelcome} />;
      case 'coming_soon':
        return <ComingSoonPage onBack={handleGoBack} title={comingSoonTitle} />;
      case 'success':
        return (
            <div className="p-6 sm:p-8 flex-grow flex flex-col items-center justify-center">
                <SuccessPage onReview={handleReviewFromSuccess} onGoToDownload={() => handleGoToDownload('driver')} />
            </div>
        );
      case 'not_registered_yet':
        return (
            <div className="p-6 sm:p-8 flex-grow flex flex-col items-center justify-center">
                <NotRegisteredYetPage onGoToRegister={handleStartRegistrationAfterFail} onGoToGuide={() => handleShowGuide('not_registered_yet')} />
            </div>
        );
      case 'approved_driver_options':
        return (
          <div className="p-6 sm:p-8 flex-grow flex flex-col items-center justify-center">
            <SuccessPage onReview={handleReviewFromApproved} onGoToDownload={() => handleGoToDownload('driver')} isApprovedFlow={true} />
          </div>
        );
      case 'already_registered':
        return (
          <div className="p-6 sm:p-8 flex-grow flex flex-col items-center justify-center">
            <AlreadyRegisteredPage onGoToDownload={() => handleGoToDownload('driver')} onGoToWelcome={handleReturnToWelcome} />
          </div>
        );
      case 'form':
        let dynamicNextButtonText;
        const isStartingAfterAuthFail = step === 1 && !!verifiedPhoneNumberOnAuthFail;
        const isPhoneNumberUnchanged = isStartingAfterAuthFail && formData.phoneNumber === verifiedPhoneNumberOnAuthFail;
        
        if (isEditing) {
            dynamicNextButtonText = hasChangesDuringEdit ? 'ذخیره و بازگشت' : 'بازگشت';
        } else if (step === TOTAL_STEPS) {
            dynamicNextButtonText = 'تایید و ذخیره اطلاعات';
        } else if (step === 1) { // This covers all step 1 scenarios
            if (isStartingAfterAuthFail && isPhoneNumberUnchanged) {
                dynamicNextButtonText = 'مرحله بعد';
            } else {
                // This will be true for:
                // 1. Normal registration flow
                // 2. Review auth flow
                // 3. The "fail" flow *after* the user changes the number
                dynamicNextButtonText = 'دریافت کد تایید';
            }
        }
        
        // The review page has its own complex layout and scrolling, so it doesn't use the standard step wrapper.
        if (step === TOTAL_STEPS + 1) {
            const isFormUnchanged = !originalFormDataOnReview || JSON.stringify(formData) === JSON.stringify(originalFormDataOnReview);
            const backHandler = reviewOrigin === 'welcome' ? handleReturnToWelcome : handleReturnToSuccess;
            return (
                <div className="p-6 sm:p-8 flex-grow flex flex-col overflow-hidden">
                    <Step8_Confirmation formData={formData} onEdit={editStep} onSubmit={handleSubmit} isSubmitDisabled={isFormUnchanged} onShowLocation={handleShowLocation} originalData={originalFormDataOnReview} onBack={backHandler} />
                </div>
            );
        }

        return (
          <>
            {!isReviewAuthFlow && step > 2 && step <= TOTAL_STEPS && (
                <StepIndicator 
                    currentStep={step - 2} 
                    totalSteps={INDICATOR_STEPS} 
                    titles={stepTitles} 
                    isEditing={isEditing}
                />
            )}
            <div className="p-6 sm:p-8 flex flex-col flex-grow overflow-hidden">
                <div dir="ltr" className="flex-grow overflow-y-auto">
                    <div dir="rtl">
                        {renderFormStep()}
                    </div>
                </div>
                {step === 2 && smsCodeError && (
                    <div className="text-center text-red-500 font-semibold pt-4">
                        {smsCodeError}
                    </div>
                )}
                <StepNavigator 
                    currentStep={step} 
                    totalSteps={isReviewAuthFlow ? 2 : TOTAL_STEPS} 
                    onNext={handleNext} 
                    onPrev={prevStep}
                    isEditing={isEditing}
                    isNextDisabled={isNextDisabled}
                    nextButtonText={dynamicNextButtonText}
                    hideNextArrow={step === 9}
                    hidePrevButton={isReviewAuthFlow || step === 1 || step === 2 || step === 3}
                />
            </div>
          </>
        );
      default:
        return null; // Should not happen
    }
  };

  const isFullWidthPage = ['about_trt', 'contact'].includes(screen);
  const isDownloadPage = ['download_driver', 'download_passenger', 'coming_soon'].includes(screen);

  const containerClass = isFullWidthPage 
    ? "w-full max-w-4xl mx-auto" 
    : "w-full max-w-md mx-auto";
    
  const contentWrapperClass = isFullWidthPage
    ? "bg-white flex flex-col flex-grow md:rounded-none md:shadow-none rounded-xl shadow-lg"
    : "bg-white rounded-xl shadow-lg flex flex-col flex-grow";
  
  const pageContent = () => {
    if (screen === 'landing') {
        return renderScreen();
    }
    return (
        <div className={`${containerClass} flex flex-col flex-grow h-full`}>
            <div className={isDownloadPage ? `flex flex-col flex-grow` : contentWrapperClass}>
                {renderScreen()}
            </div>
        </div>
    );
  };
  
  const showHeader = !mapViewFor && !viewOnlyLocation;
  const contentPaddingTopClass = showHeader && screen !== 'landing' ? 'pt-24' : '';
  const isContentPage = ['about_trt', 'contact'].includes(screen);

  return (
    <>
      {showHeader && (
        <AppHeader
          activeScreen={screen}
          onGoHome={handleGoHome}
          onGoToRegister={handleGoToRegister}
          onGoToAbout={handleGoToAbout}
          onGoToContact={handleGoToContact}
        />
      )}
      <div className={`min-h-screen flex flex-col items-center ${contentPaddingTopClass} ${
          isContentPage ? 'md:bg-white bg-slate-100' : 'bg-slate-100'
        } ${
          screen !== 'landing' ? 'p-4' : ''
        }`}>
        {pageContent()}
      </div>
    </>
  );
}

export default App;