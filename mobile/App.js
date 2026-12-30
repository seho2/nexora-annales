import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import { View, ActivityIndicator, Text } from 'react-native'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import { colors } from './src/theme'
import LoginScreen from './src/screens/LoginScreen'
import RegisterScreen from './src/screens/RegisterScreen'
import HomeScreen from './src/screens/HomeScreen'
import ProgressScreen from './src/screens/ProgressScreen'
import AccountScreen from './src/screens/AccountScreen'
import ExamScreen from './src/screens/ExamScreen'
import QuizScreen from './src/screens/QuizScreen'

const Stack = createNativeStackNavigator()
const Tabs = createBottomTabNavigator()

const tabIcons = {
  Annales: 'book-outline',
  Progression: 'stats-chart-outline',
  Compte: 'person-circle-outline',
}

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.white },
        headerTitleStyle: { color: colors.navy, fontWeight: '700' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.slateLight,
        tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.white },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={tabIcons[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tabs.Screen name="Annales" component={HomeScreen} options={{ title: 'Annales BEPC & BAC' }} />
      <Tabs.Screen name="Progression" component={ProgressScreen} options={{ title: 'Ma progression' }} />
      <Tabs.Screen name="Compte" component={AccountScreen} options={{ title: 'Mon compte' }} />
    </Tabs.Navigator>
  )
}

function RootNavigator() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 12, color: colors.slate }}>Chargement...</Text>
      </View>
    )
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTitleStyle: { color: colors.navy, fontWeight: '700' },
        headerTintColor: colors.primary,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      {user ? (
        <>
          <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="Exam" component={ExamScreen} options={{ title: 'Sujet' }} />
          <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: "Quiz d'entraînement" }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Créer un compte' }} />
        </>
      )}
    </Stack.Navigator>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  )
}
