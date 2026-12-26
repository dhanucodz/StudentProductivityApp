import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
};

type Session = {
  id: string;
  subject: string;
  day: string;
  time: string;
};

type Note = {
  id: string;
  title: string;
  content: string;
};

type Tab =
  | 'Home'
  | 'Tasks'
  | 'Timetable'
  | 'Notes'
  | 'Progress'
  | 'AI Assistant';

const STORAGE_KEY = '@student_productivity_data';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

// FIELD COMPONENT OUTSIDE APP
// This keeps TextInput identity stable while typing.
function Field({
  placeholder,
  value,
  onChangeText,
  multiline = false,
}: {
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <TextInput
      style={[
        styles.input,
        multiline && styles.multiline,
      ]}
      placeholder={placeholder}
      placeholderTextColor="#888888"
      value={value}
      onChangeText={onChangeText}
      multiline={multiline}
      blurOnSubmit={false}
      autoCorrect
    />
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Home');
  const [showWelcome, setShowWelcome] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');

  const [subject, setSubject] = useState('');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [sessionTime, setSessionTime] = useState('');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(
    'Hello! I am your Study Assistant. Ask me about Python, programming, exams, study planning, or productivity.'
  );

  // LOAD SAVED DATA
  useEffect(() => {
    async function loadData() {
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedData) {
          const data = JSON.parse(savedData);

          setTasks(Array.isArray(data.tasks) ? data.tasks : []);
          setSessions(Array.isArray(data.sessions) ? data.sessions : []);
          setNotes(Array.isArray(data.notes) ? data.notes : []);
        }
      } catch (error) {
        console.log('Data loading error:', error);
      } finally {
        setLoaded(true);
      }
    }

    loadData();
  }, []);

  // SAVE DATA AUTOMATICALLY
  useEffect(() => {
    if (!loaded) return;

    async function saveData() {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            tasks,
            sessions,
            notes,
          })
        );
      } catch (error) {
        console.log('Data saving error:', error);
      }
    }

    saveData();
  }, [tasks, sessions, notes, loaded]);

  const completedTasks = tasks.filter(
    task => task.completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100);

  // LOGOUT
  // This returns to the welcome screen without deleting study data.
  function handleLogout() {
    Alert.alert(
      'Logout',
      'Do you want to return to the welcome screen?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            setActiveTab('Home');
            setShowWelcome(true);
          },
        },
      ]
    );
  }

  // ADD TASK
  function addTask() {
    if (!taskTitle.trim()) {
      Alert.alert('Required', 'Please enter a task title.');
      return;
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title: taskTitle.trim(),
      description: taskDescription.trim(),
      completed: false,
    };

    setTasks(previous => [...previous, newTask]);

    setTaskTitle('');
    setTaskDescription('');

    Alert.alert('Success', 'Task added successfully!');
  }

  // COMPLETE TASK
  function toggleTask(id: string) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  // DELETE TASK
  function deleteTask(id: string) {
    Alert.alert(
      'Delete Task',
      'Do you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setTasks(previous =>
              previous.filter(task => task.id !== id)
            );
          },
        },
      ]
    );
  }

  // ADD TIMETABLE SESSION
  function addSession() {
    if (!subject.trim() || !sessionTime.trim()) {
      Alert.alert('Required', 'Enter subject and time.');
      return;
    }

    const newSession: Session = {
      id: Date.now().toString(),
      subject: subject.trim(),
      day: selectedDay,
      time: sessionTime.trim(),
    };

    setSessions(previous => [...previous, newSession]);

    setSubject('');
    setSessionTime('');

    Alert.alert('Success', 'Study session added!');
  }

  // DELETE SESSION
  function deleteSession(id: string) {
    setSessions(previous =>
      previous.filter(session => session.id !== id)
    );
  }

  // ADD NOTE
  function addNote() {
    if (!noteTitle.trim() || !noteContent.trim()) {
      Alert.alert('Required', 'Enter note title and content.');
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title: noteTitle.trim(),
      content: noteContent.trim(),
    };

    setNotes(previous => [...previous, newNote]);

    setNoteTitle('');
    setNoteContent('');

    Alert.alert('Success', 'Note saved successfully!');
  }

  // DELETE NOTE
  function deleteNote(id: string) {
    setNotes(previous =>
      previous.filter(note => note.id !== id)
    );
  }

  // LOCAL NOTIFICATION REMINDER
  async function scheduleReminder() {
    try {
      let permission = await Notifications.getPermissionsAsync();

      if (!permission.granted) {
        permission = await Notifications.requestPermissionsAsync();
      }

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow notifications in your phone settings.'
        );
        return;
      }

      const notificationId =
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Study Reminder',
            body: 'Time to focus on your study goals!',
            sound: 'default',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 10,
            repeats: false,
          },
        });

      if (notificationId) {
        Alert.alert(
          'Reminder Set!',
          'Your study reminder is scheduled for 10 seconds.'
        );
      }
    } catch (error) {
      console.log('Notification error:', error);

      Alert.alert(
        'Notification Error',
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  // STUDY ASSISTANT
  // This is a rule-based assistant, not a live AI service.
  function askAssistant() {
    const text = question.trim().toLowerCase();

    if (!text) {
      Alert.alert('Required', 'Please enter your question.');
      return;
    }

    let response =
      'Break your work into small steps. Focus on one topic at a time, practise regularly and take short breaks.';

    if (
      text.includes('python') ||
      text.includes('loop') ||
      text.includes('programming')
    ) {
      response =
        'Python is a beginner-friendly programming language. Two common loops are for and while. A for loop repeats over a sequence. A while loop repeats while a condition is true. Example: for i in range(5): print(i) prints numbers from 0 to 4.';
    } else if (
      text.includes('array') ||
      text.includes('linked list') ||
      text.includes('data structure')
    ) {
      response =
        'Data structures help organise and store data. An array stores elements in an indexed sequence. A linked list stores elements as connected nodes. Practise basic operations like insertion, deletion and searching.';
    } else if (
      text.includes('interview') ||
      text.includes('placement')
    ) {
      response =
        'For interview preparation: 1. Practise your self-introduction. 2. Revise programming basics. 3. Understand your project clearly. 4. Practise explaining your role and contribution. 5. Prepare common HR questions.';
    } else if (
      text.includes('timetable') ||
      text.includes('schedule') ||
      text.includes('time management')
    ) {
      response =
        'Create a daily timetable with separate time for each subject. Start with important topics, include revision time and keep short breaks between study sessions. Follow a realistic schedule.';
    } else if (
      text.includes('exam') ||
      text.includes('revision') ||
      text.includes('study')
    ) {
      response =
        'For exam preparation, divide the syllabus into small topics. Study important concepts first, prepare short notes, practise previous questions and revise what you studied regularly.';
    } else if (
      text.includes('task') ||
      text.includes('pending')
    ) {
      response =
        `Your current study summary: ${pendingTasks} pending tasks and ${completedTasks} completed tasks. Start with one pending task, finish it and then move to the next one.`;
    } else if (
      text.includes('focus') ||
      text.includes('concentrate')
    ) {
      response =
        'Choose one topic and keep distractions away. Study for a short focused period, take a small break and continue. Avoid switching between many tasks at once.';
    } else if (
      text.includes('motivation') ||
      text.includes('confidence')
    ) {
      response =
        'Build confidence through regular practice. You do not need to finish everything at once. Set a small goal, complete it and track your progress.';
    } else if (
      text.includes('project') ||
      text.includes('app')
    ) {
      response =
        'For your project, first identify the main features. Test each feature separately, check whether data is saved correctly, fix errors and prepare a short explanation of the project.';
    } else if (
      text.includes('oops') ||
      text.includes('object oriented')
    ) {
      response =
        'OOP stands for Object-Oriented Programming. Its four main concepts are Encapsulation, Inheritance, Polymorphism and Abstraction. Learn each concept with a simple programming example.';
    } else if (
      text.includes('hello') ||
      text.includes('hi ')
    ) {
      response =
        'Hello! Welcome to your Study Assistant. You can ask me about programming, exams, revision, projects and study planning.';
    }

    setAnswer(response);
    setQuestion('');
  }

  // COMMON COMPONENTS
  function Header({
    title,
    showLogout = false,
  }: {
    title: string;
    showLogout?: boolean;
  }) {
    return (
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Student Productivity App
        </Text>

        <Text style={styles.headerSubtitle}>
          {title}
        </Text>

        {showLogout && (
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  function SectionTitle({ children }: { children: string }) {
    return (
      <Text style={styles.sectionTitle}>
        {children}
      </Text>
    );
  }

  function ActionButton({
    title,
    onPress,
  }: {
    title: string;
    onPress: () => void;
  }) {
    return (
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  }

  // WELCOME SCREEN
  function WelcomeScreen() {
    return (
      <View style={styles.welcomeContainer}>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeLogo}>STUDENT</Text>

          <Text style={styles.welcomeAppName}>
            Productivity App
          </Text>

          <Text style={styles.welcomeHeading}>
            Welcome to your study space!
          </Text>

          <Text style={styles.welcomeDescription}>
            Organise your tasks, manage your timetable,
            save notes and track your study progress
            in one place.
          </Text>

          <ActionButton
            title="Get Started"
            onPress={() => setShowWelcome(false)}
          />

          <Text style={styles.welcomeFooter}>
            Your study journey starts here.
          </Text>
        </View>
      </View>
    );
  }

  // HOME SCREEN
  function HomeScreen() {
    return (
      <View>
        <Header
          title="Your Study Dashboard"
          showLogout
        />

        <Text style={styles.welcome}>
          Welcome to your study space!
        </Text>

        <Text style={styles.description}>
          Organise your tasks, manage your timetable and track your progress.
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{completedTasks}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingTasks}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        <SectionTitle>Study Progress</SectionTitle>

        <Text style={styles.progressText}>
          {progress}% completed
        </Text>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress}%` },
            ]}
          />
        </View>

        <SectionTitle>Study Reminder</SectionTitle>

        <Text style={styles.description}>
          Never forget your study time. Set a test notification reminder.
        </Text>

        <ActionButton
          title="Set 10-second Study Reminder"
          onPress={scheduleReminder}
        />

        <SectionTitle>Upcoming Study Sessions</SectionTitle>

        {sessions.length === 0 ? (
          <Text style={styles.empty}>
            No sessions added yet.
          </Text>
        ) : (
          sessions.slice(0, 3).map(session => (
            <View key={session.id} style={styles.itemCard}>
              <Text style={styles.itemTitle}>
                {session.subject}
              </Text>

              <Text style={styles.itemDescription}>
                {session.day} - {session.time}
              </Text>
            </View>
          ))
        )}

        <SectionTitle>Quick Access</SectionTitle>

        <View style={styles.quickAccess}>
          {(['Tasks', 'Timetable', 'Notes', 'Progress', 'AI Assistant'] as Tab[]).map(tab => (
            <TouchableOpacity
              key={tab}
              style={styles.quickButton}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={styles.quickButtonText}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  // TASK SCREEN
  function TasksScreen() {
    return (
      <View>
        <Header title="Manage Your Tasks" />

        <SectionTitle>Add New Task</SectionTitle>

        <Field
          placeholder="Task title"
          value={taskTitle}
          onChangeText={setTaskTitle}
        />

        <Field
          placeholder="Task description"
          value={taskDescription}
          onChangeText={setTaskDescription}
          multiline
        />

        <ActionButton
          title="Add Task"
          onPress={addTask}
        />

        <SectionTitle>My Tasks</SectionTitle>

        {tasks.length === 0 ? (
          <Text style={styles.empty}>
            No tasks available. Add a task!
          </Text>
        ) : (
          tasks.map(task => (
            <View key={task.id} style={styles.itemCard}>
              <Text
                style={[
                  styles.itemTitle,
                  task.completed && styles.completed,
                ]}
              >
                {task.title}
              </Text>

              <Text style={styles.itemDescription}>
                {task.description || 'No description'}
              </Text>

              <Text style={styles.status}>
                {task.completed ? 'Completed' : 'Pending'}
              </Text>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.smallButton}
                  onPress={() => toggleTask(task.id)}
                >
                  <Text style={styles.smallButtonText}>
                    {task.completed ? 'Undo' : 'Complete'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteTask(task.id)}
                >
                  <Text style={styles.smallButtonText}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    );
  }

  // TIMETABLE SCREEN
  function TimetableScreen() {
    return (
      <View>
        <Header title="Your Study Timetable" />

        <SectionTitle>Add Study Session</SectionTitle>

        <Field
          placeholder="Subject name"
          value={subject}
          onChangeText={setSubject}
        />

        <Text style={styles.fieldLabel}>
          Select Day
        </Text>

        <View style={styles.dayContainer}>
          {DAYS.map(day => (
            <TouchableOpacity
              key={day}
              onPress={() => setSelectedDay(day)}
              style={[
                styles.dayButton,
                selectedDay === day && styles.selectedDay,
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  selectedDay === day && styles.selectedDayText,
                ]}
              >
                {day.slice(0, 3)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Field
          placeholder="Time (example: 9:00 AM)"
          value={sessionTime}
          onChangeText={setSessionTime}
        />

        <ActionButton
          title="Add to Timetable"
          onPress={addSession}
        />

        <SectionTitle>My Study Sessions</SectionTitle>

        {sessions.length === 0 ? (
          <Text style={styles.empty}>
            No study sessions added.
          </Text>
        ) : (
          sessions.map(session => (
            <View key={session.id} style={styles.itemCard}>
              <Text style={styles.itemTitle}>
                {session.subject}
              </Text>

              <Text style={styles.itemDescription}>
                {session.day} - {session.time}
              </Text>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteSession(session.id)}
              >
                <Text style={styles.smallButtonText}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    );
  }

  // NOTES SCREEN
  function NotesScreen() {
    return (
      <View>
        <Header title="Your Study Notes" />

        <SectionTitle>Create Note</SectionTitle>

        <Field
          placeholder="Note title"
          value={noteTitle}
          onChangeText={setNoteTitle}
        />

        <Field
          placeholder="Write your notes here..."
          value={noteContent}
          onChangeText={setNoteContent}
          multiline
        />

        <ActionButton
          title="Save Note"
          onPress={addNote}
        />

        <SectionTitle>Saved Notes</SectionTitle>

        {notes.length === 0 ? (
          <Text style={styles.empty}>
            No notes saved yet.
          </Text>
        ) : (
          notes.map(note => (
            <View key={note.id} style={styles.itemCard}>
              <Text style={styles.itemTitle}>
                {note.title}
              </Text>

              <Text style={styles.itemDescription}>
                {note.content}
              </Text>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteNote(note.id)}
              >
                <Text style={styles.smallButtonText}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    );
  }

  // PROGRESS SCREEN
  function ProgressScreen() {
    return (
      <View>
        <Header title="Your Progress Tracker" />

        <View style={styles.progressCard}>
          <Text style={styles.bigProgress}>
            {progress}%
          </Text>

          <Text style={styles.description}>
            Overall task completion
          </Text>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>
        </View>

        <SectionTitle>Progress Summary</SectionTitle>

        <View style={styles.itemCard}>
          <Text style={styles.itemTitle}>
            Total Tasks: {tasks.length}
          </Text>

          <Text style={styles.itemTitle}>
            Completed Tasks: {completedTasks}
          </Text>

          <Text style={styles.itemTitle}>
            Pending Tasks: {pendingTasks}
          </Text>

          <Text style={styles.itemTitle}>
            Timetable Sessions: {sessions.length}
          </Text>

          <Text style={styles.itemTitle}>
            Saved Notes: {notes.length}
          </Text>
        </View>
      </View>
    );
  }

  // AI ASSISTANT SCREEN
  function AssistantScreen() {
    return (
      <View>
        <Header title="AI Study Assistant" />

        <Text style={styles.description}>
          Ask questions about programming, study planning,
          revision and productivity.
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            This version uses predefined study answers.
            It is not connected to a live AI service.
          </Text>
        </View>

        <SectionTitle>Your Question</SectionTitle>

        <Field
          placeholder="Type your full study question here..."
          value={question}
          onChangeText={setQuestion}
          multiline
        />

        <ActionButton
          title="Ask Assistant"
          onPress={askAssistant}
        />

        <SectionTitle>Assistant Response</SectionTitle>

        <View style={styles.answerCard}>
          <Text style={styles.itemDescription}>
            {answer}
          </Text>
        </View>

        <SectionTitle>Try These Questions</SectionTitle>

        {[
          'Explain Python loops',
          'How to prepare for exams?',
          'How to crack an interview?',
          'Explain data structures',
          'How to improve concentration?',
        ].map(item => (
          <TouchableOpacity
            key={item}
            style={styles.suggestionButton}
            onPress={() => setQuestion(item)}
          >
            <Text style={styles.suggestionText}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // NAVIGATION
  const tabs: Tab[] = [
    'Home',
    'Tasks',
    'Timetable',
    'Notes',
    'Progress',
    'AI Assistant',
  ];

  // Call screen functions directly.
  // TextInput remains the same component while typing.
  function renderScreen() {
    switch (activeTab) {
      case 'Home':
        return HomeScreen();
      case 'Tasks':
        return TasksScreen();
      case 'Timetable':
        return TimetableScreen();
      case 'Notes':
        return NotesScreen();
      case 'Progress':
        return ProgressScreen();
      case 'AI Assistant':
        return AssistantScreen();
      default:
        return HomeScreen();
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {loaded ? (
        showWelcome ? (
          <WelcomeScreen />
        ) : (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentContainer}
              keyboardShouldPersistTaps="always"
              keyboardDismissMode="none"
            >
              {renderScreen()}
            </ScrollView>

            <View style={styles.navigation}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
              >
                {tabs.map(tab => (
                  <TouchableOpacity
                    key={tab}
                    style={[
                      styles.navButton,
                      activeTab === tab && styles.activeNavButton,
                    ]}
                    onPress={() => setActiveTab(tab)}
                  >
                    <Text
                      style={[
                        styles.navText,
                        activeTab === tab && styles.activeNavText,
                      ]}
                    >
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        )
      ) : (
        <Text style={styles.loading}>
          Loading your study data...
        </Text>
      )}
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 18,
    paddingBottom: 35,
  },
  header: {
    backgroundColor: '#4355B9',
    padding: 22,
    borderRadius: 16,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    color: '#E8EAFE',
    fontSize: 15,
    marginTop: 7,
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 9,
    alignSelf: 'flex-end',
    marginTop: 14,
  },
  logoutText: {
    color: '#4355B9',
    fontSize: 13,
    fontWeight: 'bold',
  },
  welcome: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#20264A',
    marginBottom: 8,
  },
  description: {
    color: '#646B80',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#252B50',
    marginTop: 22,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 13,
    borderRadius: 13,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4355B9',
  },
  statLabel: {
    fontSize: 11,
    color: '#646B80',
    marginTop: 5,
  },
  progressText: {
    color: '#4355B9',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  progressBackground: {
    height: 12,
    backgroundColor: '#DDE1F5',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: 12,
    backgroundColor: '#4355B9',
    borderRadius: 10,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE1F0',
    borderRadius: 11,
    padding: 13,
    fontSize: 14,
    color: '#252B50',
    marginBottom: 12,
    minHeight: 48,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  fieldLabel: {
    fontWeight: 'bold',
    color: '#252B50',
    marginBottom: 9,
  },
  button: {
    backgroundColor: '#4355B9',
    padding: 15,
    borderRadius: 11,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EAECF5',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#252B50',
    marginBottom: 6,
  },
  itemDescription: {
    fontSize: 14,
    color: '#646B80',
    lineHeight: 21,
  },
  status: {
    color: '#4355B9',
    fontWeight: 'bold',
    marginTop: 8,
  },
  completed: {
    textDecorationLine: 'line-through',
    color: '#888888',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  smallButton: {
    backgroundColor: '#4355B9',
    padding: 10,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#D94B5B',
    padding: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  smallButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  dayContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 14,
  },
  dayButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 8,
    backgroundColor: '#E3E6F5',
  },
  selectedDay: {
    backgroundColor: '#4355B9',
  },
  dayText: {
    color: '#333B68',
    fontWeight: 'bold',
  },
  selectedDayText: {
    color: '#FFFFFF',
  },
  empty: {
    color: '#777777',
    textAlign: 'center',
    marginTop: 15,
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    alignItems: 'center',
    borderRadius: 15,
  },
  bigProgress: {
    fontSize: 42,
    color: '#4355B9',
    fontWeight: 'bold',
  },
  answerCard: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 13,
    borderLeftWidth: 4,
    borderLeftColor: '#4355B9',
  },
  infoBox: {
    backgroundColor: '#E8EAFE',
    padding: 13,
    borderRadius: 10,
    marginBottom: 10,
  },
  infoText: {
    color: '#4355B9',
    fontSize: 13,
    lineHeight: 20,
  },
  suggestionButton: {
    backgroundColor: '#FFFFFF',
    padding: 13,
    borderRadius: 10,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: '#DDE1F0',
  },
  suggestionText: {
    color: '#4355B9',
    fontSize: 14,
    fontWeight: '600',
  },
  loading: {
    textAlign: 'center',
    marginTop: 50,
    color: '#4355B9',
    fontSize: 16,
  },
  navigation: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#E5E7F0',
  },
  navButton: {
    paddingVertical: 11,
    paddingHorizontal: 13,
    marginHorizontal: 3,
    borderRadius: 10,
  },
  activeNavButton: {
    backgroundColor: '#4355B9',
  },
  navText: {
    color: '#555D78',
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeNavText: {
    color: '#FFFFFF',
  },
  quickAccess: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  quickButton: {
    backgroundColor: '#E3E6F5',
    padding: 12,
    borderRadius: 9,
  },
  quickButtonText: {
    color: '#4355B9',
    fontWeight: 'bold',
    fontSize: 12,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
  },
  welcomeLogo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4355B9',
    letterSpacing: 4,
  },
  welcomeAppName: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#252B50',
    marginTop: 8,
    marginBottom: 25,
  },
  welcomeHeading: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#252B50',
    textAlign: 'center',
    marginBottom: 12,
  },
  welcomeDescription: {
    fontSize: 14,
    color: '#646B80',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 25,
  },
  welcomeFooter: {
    color: '#777777',
    fontSize: 12,
    marginTop: 12,
  },
});