import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
   View,
   Text,
   TouchableOpacity,
   FlatList,
   TextInput, /* Modal,  */
   StyleSheet,
   ScrollView,
   Alert,
   Platform
} from 'react-native';
import { useNavigation, useTheme } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SessionExerciseContainer } from '@/features/training';
import API_ENDPOINTS from '@/constants/apiEndpoints';
import useAuth from '@/context/authContext';
import { ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { validateName, validateString, validateNumber } from '@/utils/validation';
import Button from '@/components/ui/Button';
import ModalSlideUp from '@/components/ui/ModalSlideUp';
import { Stack } from "expo-router";
import Spinner from '@/components/ui/Spinner';
import useThemeContext from '@/context/themeContext';
import { useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Sortable from 'react-native-sortables';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardAvoidingView } from 'react-native';
import DateTimePicker, { DateType, useDefaultStyles } from 'react-native-ui-datepicker';


type DraftExercise = {
   id: string | number;
   name: string;
   category?: string;
   sets: unknown[];
   statistics?: unknown[];
};

type DraftSessionData = {
   sessionName: string;
   sessionNotes: string;
   startTime: string;
   rating: number;
   exercises: DraftExercise[];
};

function assertDraftSessionData(data: unknown): asserts data is DraftSessionData {
   if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      throw new TypeError(`Invalid draft session: expected object, got ${data === null ? 'null' : typeof data}`);
   }
   const record = data as Record<string, unknown>;
   if (typeof record.sessionName !== 'string') {
      throw new TypeError(`Invalid draft sessionName: expected string, got ${typeof record.sessionName}`);
   }
   if (typeof record.sessionNotes !== 'string') {
      throw new TypeError(`Invalid draft sessionNotes: expected string, got ${typeof record.sessionNotes}`);
   }
   if (typeof record.startTime !== 'string' || Number.isNaN(new Date(record.startTime).getTime())) {
      throw new TypeError(`Invalid draft startTime: expected valid date string, got ${String(record.startTime)}`);
   }
   if (typeof record.rating !== 'number' || Number.isNaN(record.rating)) {
      throw new TypeError(`Invalid draft rating: expected number, got ${typeof record.rating}`);
   }
   if (!Array.isArray(record.exercises)) {
      throw new TypeError(`Invalid draft exercises: expected array, got ${typeof record.exercises}`);
   }
   for (let i = 0; i < record.exercises.length; i++) {
      const ex = record.exercises[i] as Record<string, unknown> | null;
      if (typeof ex !== 'object' || ex === null || Array.isArray(ex)) {
         throw new TypeError(`Invalid draft exercise at index ${i}: expected object`);
      }
      if (ex.id === undefined || ex.id === null) {
         throw new TypeError(`Invalid draft exercise[${i}].id: missing id`);
      }
      if (typeof ex.name !== 'string') {
         throw new TypeError(`Invalid draft exercise[${i}].name: expected string, got ${typeof ex.name}`);
      }
      if (!Array.isArray(ex.sets)) {
         throw new TypeError(`Invalid draft exercise[${i}].sets: expected array, got ${typeof ex.sets}`);
      }
   }
}

export default function StartSession() {


   const { colors, theme, deviceTheme } = useThemeContext();


   const styles = useMemo(() => StyleSheet.create({
      container: {
         width: '100%',
         backgroundColor: colors.background,
         padding: 16,
         paddingBottom: 36,
      },
      topCard: {
         backgroundColor: colors.surface,
         borderRadius: 16,
         padding: 14,
         borderWidth: 1,
         borderColor: colors.border,
         marginBottom: 12,
      },
      nameTimerRow: {
         flexDirection: 'row',
         alignItems: 'center',
         gap: 10,
      },
      nameInput: {
         flex: 1,
         backgroundColor: colors.surfaceSecondary,
         borderWidth: 1,
         borderColor: colors.border,
         borderRadius: 12,
         paddingHorizontal: 12,
         paddingVertical: 10,
         fontSize: 15,
         fontFamily: 'outfitb',
         color: colors.text,
      },
      timerBadge: {
         backgroundColor: colors.tint,
         borderRadius: 12,
         paddingHorizontal: 12,
         paddingVertical: 10,
         flexDirection: 'row',
         alignItems: 'center',
         gap: 5,
      },
      timerText: {
         color: colors.onTint,
         fontFamily: 'outfitb',
         fontSize: 14,
      },
      detailsToggleRow: {
         flexDirection: 'row',
         justifyContent: 'space-between',
         alignItems: 'center',
         marginTop: 12,
         paddingTop: 10,
         borderTopWidth: 1,
         borderTopColor: colors.border,
      },
      detailsSummaryLeft: {
         flexDirection: 'row',
         alignItems: 'center',
         gap: 8,
      },
      detailsSummaryText: {
         fontSize: 13,
         fontFamily: 'outfitb',
         color: colors.textSecondary,
      },
      detailsExpandedBox: {
         marginTop: 12,
         gap: 12,
      },
      textInput: {
         borderWidth: 1,
         borderColor: colors.border,
         borderRadius: 12,
         padding: 12,
         fontSize: 14,
         fontFamily: 'outfitr',
         color: colors.text,
         backgroundColor: colors.surfaceSecondary,
      },
      inputLabel: {
         fontSize: 12,
         fontFamily: 'outfitb',
         color: colors.textSecondary,
         marginBottom: 6,
         textTransform: 'uppercase',
         letterSpacing: 0.5,
      },
      ratingRow: {
         flexDirection: 'row',
         alignItems: 'center',
         gap: 8,
      },
      actionRow: {
         flexDirection: 'row',
         gap: 10,
         marginBottom: 14,
      },
      emptyState: {
         backgroundColor: colors.surface,
         borderRadius: 16,
         borderWidth: 1,
         borderColor: colors.border,
         justifyContent: 'center',
         alignItems: 'center',
         paddingVertical: 30,
         paddingHorizontal: 20,
         marginTop: 4,
      },
      emptyStateTitle: {
         fontFamily: 'outfitb',
         fontSize: 16,
         color: colors.text,
         marginTop: 8,
      },
      emptyStateText: {
         textAlign: 'center',
         color: colors.textSecondary,
         fontFamily: 'outfitr',
         fontSize: 13,
         marginTop: 4,
      },
      saveButton: {
         backgroundColor: colors.tint,
         paddingVertical: 14,
         borderRadius: 12,
         alignItems: 'center',
         marginTop: 14,
      },
      saveButtonText: {
         color: colors.onTint,
         fontFamily: 'outfitb',
         fontSize: 15,
      },
      searchInput: {
         backgroundColor: colors.surfaceSecondary,
         paddingHorizontal: 14,
         paddingVertical: 12,
         borderWidth: 1,
         borderColor: colors.border,
         color: colors.text,
         borderRadius: 12,
         marginBottom: 12,
         fontSize: 15,
         fontFamily: 'outfitr',
      },
      searchResultItem: {
         backgroundColor: colors.surfaceSecondary,
         borderRadius: 12,
         padding: 13,
         marginBottom: 8,
         borderWidth: 1,
         borderColor: colors.border,
      },
      searchResultItemSelected: {
         backgroundColor: colors.tintLighter,
         borderColor: colors.tint,
         borderLeftWidth: 4,
      },
      searchResultName: {
         fontSize: 15,
         fontFamily: 'outfitb',
         color: colors.text,
      },
      searchResultCategory: {
         fontSize: 12,
         fontFamily: 'outfitr',
         color: colors.textSecondary,
         marginTop: 3,
         textTransform: 'capitalize',
      },
      emptySearchText: {
         textAlign: 'center',
         padding: 18,
         fontFamily: 'outfitr',
         color: colors.textSecondary,
      },
      loadingContainer: {
         flex: 1,
         justifyContent: 'center',
         alignItems: 'center',
         padding: 20,
      },
      loadingText: {
         marginTop: 10,
         fontSize: 14,
         fontFamily: 'outfitr',
         color: colors.textSecondary,
      },
      stepHeader: {
         flexDirection: 'row',
         alignItems: 'center',
         gap: 8,
         marginTop: 12,
         marginBottom: 8,
      },
      stepBadge: {
         width: 22,
         height: 22,
         borderRadius: 11,
         backgroundColor: colors.tint,
         alignItems: 'center',
         justifyContent: 'center',
      },
      stepBadgeText: {
         color: colors.onTint,
         fontFamily: 'outfitb',
         fontSize: 12,
      },
      stepTitle: {
         fontSize: 14,
         fontFamily: 'outfitb',
         color: colors.text,
      },
   }), [colors]);

   const [showDetails, setShowDetails] = useState(false);

   const [modalVisible, setModalVisible] = useState(false);
   const [searchQuery, setSearchQuery] = useState('');
   const [selectedCategory, setSelectedCategory] = useState<any>(null);

   // SESSION DATA STATES
   const [sessionName, setSessionName] = useState('');
   const [sessionNotes, setSessionNotes] = useState('');
   const startTime = useRef(new Date())
   const [rating, setRating] = useState(1);
   const [duration, setDuration] = useState<any>(null) // Duration as a date;
   const [exercises, setExercises] = useState<any[]>([]);


   const handleDragEnd = (params: any) => {
      const {
         key,           // The key of the dragged item
         fromIndex,     // Original position
         toIndex,       // New position
         indexToKey,    // Array of keys in new order
         keyToIndex,    // Object mapping keys to new indices
         data           // Reordered data array
      } = params;
      const newExercises = [...data]
      setExercises(newExercises)
   }

   const renderItem = useCallback(
      ({ item }: any) => (
         <SessionExerciseContainer
            item={item}
            removeExercise={removeExercise}
            updateExerciseData={updateExerciseData}
         />
      ),
      []
   );


   // GATHER THE DRAFT SESSION DATA FROM ASYNC STORAGE
   useEffect(() => {
      const run = async () => {
         try {
            const draftSessionData = await AsyncStorage.getItem(`session-data-${userId}`);
            if (draftSessionData) {
               const extractedData: unknown = JSON.parse(draftSessionData);
               assertDraftSessionData(extractedData);
               if (extractedData.exercises.length === 0) return
               Alert.alert(
                  'Draft session found',
                  'Would you like to import your previous unsaved session?',
                  [
                     {
                        text: 'Cancel',
                        style: 'cancel',
                     },
                     {
                        text: 'Yes',
                        onPress: () => {

                           // Draft session data exists => fill the items
                           setSessionName(extractedData.sessionName)
                           setSessionNotes(extractedData.sessionNotes)
                           startTime.current = new Date(extractedData.startTime)
                           setRating(extractedData.rating)
                           setExercises(extractedData.exercises)
                           console.log("imported Exercises", extractedData.exercises)
                           console.log("----------------------------")
                           const newDuration = new Date().getTime() - new Date(extractedData.startTime).getTime()
                           console.log("new duration imported", newDuration)
                           setDuration(newDuration)
                        }
                     }
                  ]
               )

            }
         } catch (error) {
            console.error('Error retrieving draft session data:', error);
         }
      }
      console.log("imported session data", sessionData.current)
      run();
   }, []);


   const didMount = useRef(false);
   // AUTO SAVING FUNCTIONALITY
   useEffect(() => {
      const run = async () => {
         try {
            console.log("1")
            setAutoSaveLoading(true)
            console.log("2")
            sessionData.current = {
               sessionName: sessionName,
               sessionNotes: sessionNotes,
               startTime: startTime.current.toISOString(),
               rating: rating,
               exercises: exercises,
            }
            console.log("3")
            setTimeout(() => setAutoSaveLoading(false), 1000);
            await AsyncStorage.setItem(`session-data-${userId}`, JSON.stringify(sessionData.current));
            console.log('Session data saved.');
         } catch (error) {
            console.error('Error saving session data:', error);
         }
      }
      if (didMount.current) {
         console.log("running the update saving data function")
         run();
      } else {
         console.log("didMount is false turning it to true")
         didMount.current = true
      }
   }, [sessionName, sessionNotes, startTime, rating, exercises])


   // TIMER FUNCTIONALITY FEATURE
   useEffect(() => {
      // THE DURATION INTERVAL
      const interval = setInterval(() => {
         const newDuration = new Date().getTime() - startTime.current.getTime();
         setDuration(newDuration);
      }, 1000);
      return () => clearInterval(interval);
   }, [])

   // The current session data
   const sessionData = useRef<any>(null)
   // For display the auto save session data every interval loading state
   const [autoSaveLoading, setAutoSaveLoading] = useState(false)


   const [importFromCollectionModalVisible, setImportFromCollectionModalVisible] = useState(false);

   const [isLoadingSearchExercises, setIsLoadingSearchExercises] = useState(false);


   const [filteredExercises, setFilteredExercises] = useState<any[]>([]);


   const { authenticated, userId } = useAuth();

   // Mock exercise data for search results
   const [planExercises, setPlanExercises] = useState<any[]>([]);
   const [isLoadingPlanExercises, setIsLoadingPlanExercises] = useState(false)

   const [collections, setCollections] = useState<any[]>([]);
   const [selectedCollection, setSelectedCollection] = useState<any>(null);
   const handleCollectionSelect = async (collection: any) => {
      if (collection.collectionId === selectedCollection?.collectionId) {
         // If the same collection is selected, reset the state
         setSelectedCollection(null);
         setSelectedPlan(null);
         return;
      }
      setSelectedCollection(collection);
      setIsLoadingPlans(true);
      // fetch the plans for the selected collection
      try {
         const res = await fetch(API_ENDPOINTS.WORKOUT_PLANS_BY_COLLECTION(collection.collectionId), {
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${authenticated}`
            }
         });
         if (!res.ok) {
            console.error('response not ok');
            throw (new Error('Failed to fetch plans'));
            return;
         }
         const { success, message, data } = await res.json();
         if (!success) {
            throw new Error(message);
         }
         setPlans(data);
         setIsLoadingPlans(false);
      } catch (error) {
         console.error('Error fetching plans:', error);
         setSelectedPlan(null);
         Alert.alert('Error', 'Failed to fetch plans');
         setIsLoadingPlans(false);
      }
   }


   const fetchExercisesPreview = async (planId: any) => {
      try {
         const res = await fetch(API_ENDPOINTS.WORKOUT_PLAN_EXERCISES(planId), {
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${authenticated}`
            }
         });
         if (!res.ok) {
            console.error('Error fetching exercises preview');
            throw new Error('Failed to fetch exercises preview');
         }
         const { success, message, data } = await res.json();
         if (!success) {
            console.error('Error fetching exercises preview:', message);
            throw new Error(message);
         }
         return { success: true, data };
      } catch (error) {
         console.error('Error fetching exercises preview:', error);
         Alert.alert('Error', 'Failed to fetch exercises preview');
         return { success: false, message: (error as Error).message };
      }
   }
   const [plans, setPlans] = useState<any[]>([]);
   const [selectedPlan, setSelectedPlan] = useState<any>(null);

   const handlePlanSelect = async (plan: any) => {
      if (plan.id === selectedPlan?.id) {
         // If the same plan is selected, reset the state
         // WHICH MEANS UNSELECT THAT PLAN
         console.log('S[PPPPPP', selectedPlan)
         setSelectedPlan(null)
         return;
      }
      console.log('plan selected', plan)
      setSelectedPlan(plan);
      console.log("plano", selectedPlan)

      setIsLoadingPlanExercises(true);

      const response = await fetchExercisesPreview(plan.id);
      console.log('response', response)
      if (response.success) {
         setPlanExercises(response.data);
      } else {
         Alert.alert('Error', response.message);
         setPlanExercises([]);
      }
      console.log('planExercises', planExercises)
      console.log('selectedPlan', selectedPlan)
      setIsLoadingPlanExercises(false);
   }


   const [isLoadingCollections, setIsLoadingCollections] = useState(false);
   const [isLoadingPlans, setIsLoadingPlans] = useState(false);

   const importCollectionsButtonPressed = async () => {
      setSelectedPlan(null);
      setSelectedCollection(null);
      setPlans([]);
      setPlanExercises([]);
      setSelectedCollection(null);
      setIsLoadingCollections(true);
      setImportFromCollectionModalVisible(true);
      try {
         const res = await fetch(API_ENDPOINTS.WORKOUT_COLLECTIONS, {
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${authenticated}`
            }
         });
         if (!res.ok) {
            console.error('Error fetching collections');
            setIsLoadingCollections(false);
            setCollections([]);
            throw new Error('Failed to fetch collections');
         }
         const { success, message, data } = await res.json();
         console.log('data', data)
         if (!success) {
            console.error('Error fetching collections:', message);
            throw new Error(message);
         }
         setCollections(data);
         setIsLoadingCollections(false);
      } catch (error) {
         console.error('Error fetching collections:', error);
         Alert.alert('Error', 'Failed to fetch collections');
         setIsLoadingCollections(false);
      }
   }


   const addManyExercisesToSession = (exercisesArray: any[]) => {
      const newExercises = exercisesArray.map((exercise: any) => ({
         id: exercise.exercises.id,
         name: exercise.exercises.name,
         category: exercise.exercises.category,
         sets: []
      }));
      // Check if any of the exercises already exist in the session
      const existingExerciseIds = exercises.map(exercise => exercise.id);
      const filteredExercises = newExercises.filter((exercise: any) => !existingExerciseIds.includes(exercise.id));
      if (filteredExercises.length === 0) {
         Alert.alert(
            "Exercises Already Added",
            "All selected exercises are already in your session.",
            [{ text: "OK" }]
         );
         return;
      }

      setExercises([...exercises, ...filteredExercises]);
   };

   const addExerciseToSession = async (exercise: any) => {
      try {

         // Check if the exercise already exists in the session
         const exerciseExists = exercises.some(existingExercise => existingExercise.id === exercise.id);

         if (exerciseExists) {
            Alert.alert(
               "Exercise Already Added",
               "This exercise is already in your session.",
               [{ text: "OK" }]
            );
            return;
         }


         const response = await fetch(API_ENDPOINTS.EXERCISE_STATISTICS(exercise.id), {
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${authenticated}`
            }
         })
         if (!response.ok) {
            throw new Error((await response.json()).message || 'Failed to fetch exercise statistics');
         }
         const { success, message, data } = await response.json();
         if (!success) {
            throw new Error(message);
         }

         console.log('latest data ', data)
         // now data contains all the previous sets of this exercise
         // we need to filter the latest session only
         let filtered;
         if (Array.isArray(data) && data.length > 0) {

            console.log('entered')

            filtered = data.sort((a: any, b: any) => new Date(b.creationdate).getTime() - new Date(a.creationdate).getTime())
            const latest = data[0]
            console.log("latest", latest)
            filtered = filtered.filter((item: any) => {
               const ses = latest.sessionId;
               return item.sessionId === ses
            }).sort((a: any, b: any) => (a.order - b.order))
         } else {
            filtered = []
         }

         console.log("filtered", filtered)

         const exerciseDetails = {
            id: exercise.id,
            name: exercise.name,
            category: exercise.category,
            sets: [],
            "statistics": filtered
         }

         console.log('detaile', exerciseDetails)

         console.log("settings exercise")
         setExercises((prev: any[]) => {
            return [...prev, exerciseDetails]
         });
         setModalVisible(false);
      } catch (error) {
         console.error('Error fetching exercise statistics:', error);
         Alert.alert('Error', (error as Error).message);
      }
   };


   const saveSession = async () => {
      const io = async () => {
         setLoading(true);
         try {
            // verify session name available
            const nameCheck = validateName(sessionName);
            if (!nameCheck.success) {
               Alert.alert('Error', nameCheck.message);
               return;
            }
            // verify session Note when provided
            if (sessionNotes.trim() !== "") {
               const noteCheck = validateString(sessionNotes);
               if (!noteCheck.success) {
                  Alert.alert('Error', noteCheck.message);
                  return;
               }
            }


         // verify exercises infos are available
         if (exercises.length === 0) {
            console.log('No exercises added');
            Alert.alert('Error', 'Please add at least one exercise to the session');
            return;
         }


         // verify exercises infos are available
         let exercisesSetsMissing = false;

         for (const exercise of exercises) {
            if (!exercise.sets || exercise.sets.length === 0) {
               console.log('No sets added for exercise', exercise.name);
               Alert.alert('Error', `Please add at least one set for the exercise: ${exercise.name}`);
               exercisesSetsMissing = true;
               break;
            }

            for (const set of exercise.sets) {
               if (!set.reps || !set.weight || set.reps <= 0 || set.weight <= 0 || !["kg", "lbs"].includes(set.unit)) {
                  console.log('No reps or weight added for this set');
                  Alert.alert('Error', `Please add reps and weight for the set`);
                  exercisesSetsMissing = true;
                  break;
               }
            }

            if (exercisesSetsMissing) break;
         }


         if (exercisesSetsMissing) {
            return;
         }
         const exercisesArray = exercises.map((exercise, index) => ({
            ...exercise,
            order: index
         }));
         const endTime = new Date();
         console.log('fetching session')
         console.log("def", API_ENDPOINTS)
         const res = await fetch(API_ENDPOINTS.WORKOUT_SESSIONS, {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${authenticated}`
            },
            body: JSON.stringify({
               planId: null,
               name: sessionName,
               startTime: startTime.current.toISOString(),
               endTime: endTime.toISOString(),
               note: sessionNotes.trim() || null,
               rating: rating ?? null,
               exercisesArray: exercisesArray
            })
         });
         if (!res.ok) {
            let errMsg = "Server error";
            try {
               const errBody = await res.json();
               if (errBody?.message) errMsg = errBody.message;
            } catch {
               // Ignore non-JSON error body
            }
            Alert.alert("Error", errMsg);
            return;
         }
         const { success, message } = await res.json();
         if (!success) {
            Alert.alert('Error', message || 'Failed to save session');
            return;
         }
         await AsyncStorage.removeItem(`session-data-${userId}`);
         router.back();
         } catch (error) {
            Alert.alert('Error', (error as Error).message || 'Failed to save session');
         } finally {
            setLoading(false);
         }
      }
      await io();
   }

   const updateExerciseData = (id: any, field: any, value: any) => {
      console.log("exos", exercises)
      console.log(id)
      console.log(value, field)
      setExercises((prev: any[]) => {
         console.log('previous exercises', prev)
         const updatedExercises = prev.map(exercise =>
            exercise.id === id ? { ...exercise, [field]: value } : exercise
         );
         console.log('UPDATED EXOS', updatedExercises)
         return updatedExercises;
      });
   };

   const removeExercise = (id: any) => {
      console.log('removing exercise')
      setExercises((prev: any[]) => {
         console.log('previous exercises', prev)
         const newExercises = prev.filter(exercise => exercise.id !== id);
         console.log('newExercises', newExercises)
         return newExercises;
      });
   };

   const searchExercises = async (query: any) => {
      setSearchQuery(query);
      if (query.length === 0) {
         setFilteredExercises([]);
         setIsLoadingSearchExercises(false);
         return;
      }
      setIsLoadingSearchExercises(true);
      const res = await fetch(`${API_ENDPOINTS.EXPLORE_EXERCISES}?name=${query}&sets=true`, {
         headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authenticated}`
         }
      });
      if (!res.ok) {
         console.log('Error fetching exercises');
         Alert.alert('Error', 'Failed to fetch exercises');
         return;
      }
      const { success, message, data } = await res.json();
      if (!success) {
         Alert.alert('Error', message);
         return;
      }

      setFilteredExercises(data.exercises);
      setIsLoadingSearchExercises(false);
   };

   const [visibleDatePicker, setVisibleDatePicker] = useState(false);
   const defaultStyles = useDefaultStyles(theme === "device" ? deviceTheme : theme);
   const today = new Date();
   const [selected, setSelected] = useState(today);


   const [loading, setLoading] = useState(false);

   if (loading) {
      return (
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
            <ActivityIndicator size="large" color={colors.tint} />
            <Text style={{ marginTop: 10, fontFamily: 'outfitr', color: colors.textSecondary }}>Saving session...</Text>
         </View>
      );
   }

   const formattedDuration = `${Math.floor(duration / 3600000)
      .toString()
      .padStart(2, '0')}:${Math.floor((duration / 60000) % 60)
         .toString()
         .padStart(2, '0')}:${Math.floor((duration / 1000) % 60)
            .toString()
            .padStart(2, '0')}`;

   return (
      <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
         <Stack.Screen
            options={{
               headerRight: () => (
                  <Spinner size={"small"} visible={autoSaveLoading} />
               )
            }}
         />
         <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
         >
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
               {/* Compact Session Header Card */}
               <View style={styles.topCard}>
                  <View style={styles.nameTimerRow}>
                     <TextInput
                        style={styles.nameInput}
                        placeholder="Session name (e.g. Push Day)"
                        placeholderTextColor={colors.textMuted}
                        value={sessionName}
                        onChangeText={setSessionName}
                     />
                     <View style={styles.timerBadge}>
                        <MaterialCommunityIcons name="clock-outline" size={16} color={colors.onTint} />
                        <Text style={styles.timerText}>{formattedDuration}</Text>
                     </View>
                  </View>

                  <TouchableOpacity
                     activeOpacity={0.75}
                     style={styles.detailsToggleRow}
                     onPress={() => setShowDetails((prev) => !prev)}
                  >
                     <View style={styles.detailsSummaryLeft}>
                        <MaterialCommunityIcons name="star" size={16} color={colors.tint} />
                        <Text style={styles.detailsSummaryText}>
                           Rating {rating}/5 · {sessionNotes ? 'Notes added' : 'Add notes'}
                        </Text>
                     </View>
                     <MaterialCommunityIcons
                        name={showDetails ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color={colors.textMuted}
                     />
                  </TouchableOpacity>

                  {showDetails && (
                     <View style={styles.detailsExpandedBox}>
                        <View>
                           <Text style={styles.inputLabel}>Rating</Text>
                           <View style={styles.ratingRow}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                 <TouchableOpacity
                                    key={star}
                                    hitSlop={8}
                                    onPress={() => setRating(star)}
                                 >
                                    <MaterialCommunityIcons
                                       name={star <= rating ? "star" : "star-outline"}
                                       size={26}
                                       color={star <= rating ? colors.tint : colors.border}
                                    />
                                 </TouchableOpacity>
                              ))}
                           </View>
                        </View>

                        <View>
                           <Text style={styles.inputLabel}>Notes (optional)</Text>
                           <TextInput
                              style={[styles.textInput, { minHeight: 74, textAlignVertical: 'top' }]}
                              placeholder="How did this workout feel?"
                              placeholderTextColor={colors.textMuted}
                              value={sessionNotes}
                              onChangeText={setSessionNotes}
                              multiline={true}
                              numberOfLines={3}
                           />
                        </View>
                     </View>
                  )}
               </View>

               <View style={styles.actionRow}>
                  <Button
                     text="Add Exercise"
                     icon="magnify"
                     type="primary"
                     onClick={() => setModalVisible(true)}
                     styles={{ flex: 1, paddingVertical: 11 }}
                  />
                  <Button
                     text="Import Plan"
                     icon="folder-download-outline"
                     type="secondary"
                     onClick={() => importCollectionsButtonPressed()}
                     styles={{ flex: 1, paddingVertical: 11 }}
                  />
               </View>

               {exercises.length === 0 ? (
                  <View style={styles.emptyState}>
                     <MaterialCommunityIcons name="dumbbell" size={30} color={colors.tint} />
                     <Text style={styles.emptyStateTitle}>Ready to train</Text>
                     <Text style={styles.emptyStateText}>
                        Add exercises individually or import a saved workout plan above.
                     </Text>
                  </View>
               ) : (
                  // Draggable list of exercises
                  <Sortable.Grid
                     onDragEnd={handleDragEnd}
                     columns={1} // Single column = full width items
                     columnGap={0}
                     data={exercises}
                     keyExtractor={(item) => String(item.id)}
                     renderItem={renderItem}
                     rowGap={12} // Space between items
                  />
               )}

               {exercises.length > 0 && (
                  <Button
                     text="Finish & Save Session"
                     icon="check-circle-outline"
                     onClick={() => saveSession()}
                     styles={{ marginTop: 18 }}
                     type="primary"
                     disabled={exercises.length === 0}
                  />
               )}
            </ScrollView>

            {/* Exercise Search Modal */}
            <ModalSlideUp
               isVisible={modalVisible}
               onClose={() => setModalVisible(false)}
               props={{
                  title: 'Add Exercises',
               }}
            >
               <TextInput
                  style={styles.searchInput}
                  placeholder="Search exercises..."
                  placeholderTextColor={colors.textMuted}
                  value={searchQuery}
                  onChangeText={searchExercises}
               />

               {isLoadingSearchExercises ? (
                  <View style={styles.loadingContainer}>
                     <ActivityIndicator size="large" color={colors.tint} />
                     <Text style={styles.loadingText}>Loading exercises...</Text>
                  </View>
               ) : (
                  <FlatList
                     data={filteredExercises}
                     keyExtractor={(item) => item.id}
                     showsVerticalScrollIndicator={false}
                     renderItem={({ item }: any) => (
                        <TouchableOpacity
                           style={styles.searchResultItem}
                           onPress={() => addExerciseToSession(item)}
                        >
                           <Text style={styles.searchResultName}>{item.name}</Text>
                           <Text style={styles.searchResultCategory}>{item.category}</Text>
                        </TouchableOpacity>
                     )}
                     ListEmptyComponent={
                        <Text style={styles.emptySearchText}>Type to search exercises</Text>
                     }
                  />
               )}
            </ModalSlideUp>

            {/* Modal for Importing from Collection */}
            <ModalSlideUp
               isVisible={importFromCollectionModalVisible}
               onClose={() => setImportFromCollectionModalVisible(false)}
               props={{
                  title: 'Import from Collection',
               }}
            >
               <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.stepHeader}>
                     <View style={styles.stepBadge}>
                        <Text style={styles.stepBadgeText}>1</Text>
                     </View>
                     <Text style={styles.stepTitle}>Select Collection</Text>
                  </View>

                  {isLoadingCollections ? (
                     <ActivityIndicator size="small" color={colors.tint} style={{ marginVertical: 12 }} />
                  ) : collections.length === 0 ? (
                     <Text style={styles.emptySearchText}>No collections found</Text>
                  ) : (
                     collections.map((item) => (
                        <TouchableOpacity
                           key={item.collectionId}
                           style={[
                              styles.searchResultItem,
                              item.collectionId === selectedCollection?.collectionId && styles.searchResultItemSelected,
                           ]}
                           onPress={() => handleCollectionSelect(item)}
                        >
                           <Text style={styles.searchResultName}>{item.title}</Text>
                        </TouchableOpacity>
                     ))
                  )}

                  {selectedCollection && (
                     <View>
                        <View style={styles.stepHeader}>
                           <View style={styles.stepBadge}>
                              <Text style={styles.stepBadgeText}>2</Text>
                           </View>
                           <Text style={styles.stepTitle}>Select Plan</Text>
                        </View>

                        {isLoadingPlans ? (
                           <ActivityIndicator size="small" color={colors.tint} style={{ marginVertical: 12 }} />
                        ) : plans.length === 0 ? (
                           <Text style={styles.emptySearchText}>No plans found</Text>
                        ) : (
                           plans.map((item) => (
                              <TouchableOpacity
                                 key={item.id}
                                 style={[
                                    styles.searchResultItem,
                                    item.id === selectedPlan?.id && styles.searchResultItemSelected,
                                 ]}
                                 onPress={() => handlePlanSelect(item)}
                              >
                                 <Text style={styles.searchResultName}>{item.title}</Text>
                              </TouchableOpacity>
                           ))
                        )}
                     </View>
                  )}

                  {selectedPlan && (
                     <View>
                        <View style={styles.stepHeader}>
                           <View style={styles.stepBadge}>
                              <Text style={styles.stepBadgeText}>3</Text>
                           </View>
                           <Text style={styles.stepTitle}>Exercises Preview ({planExercises.length})</Text>
                        </View>
                        {isLoadingPlanExercises ? (
                           <ActivityIndicator size="small" color={colors.tint} style={{ marginVertical: 12 }} />
                        ) : planExercises.length === 0 ? (
                           <Text style={styles.emptySearchText}>No exercises in this plan</Text>
                        ) : (
                           planExercises.map((item) => (
                              <View
                                 key={item.exercises.id}
                                 style={styles.searchResultItem}
                              >
                                 <Text style={styles.searchResultName}>{item.exercises.name}</Text>
                              </View>
                           ))
                        )}
                     </View>
                  )}
               </ScrollView>

               {selectedPlan && planExercises.length > 0 && (
                  <TouchableOpacity
                     style={styles.saveButton}
                     onPress={() => {
                        addManyExercisesToSession(planExercises);
                        setSelectedPlan(null);
                        setSelectedCollection(null);
                        setPlans([]);
                        setPlanExercises([]);
                        setImportFromCollectionModalVisible(false);
                     }}
                  >
                     <Text style={styles.saveButtonText}>
                        Import {planExercises.length} Exercises
                     </Text>
                  </TouchableOpacity>
               )}
            </ModalSlideUp>
         </KeyboardAvoidingView>
      </View>
      </GestureHandlerRootView>
   );
}