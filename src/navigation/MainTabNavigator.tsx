import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/HomeScreen';
import MapScreen from '../screens/MapScreen';
import ReportScreen from '../screens/ReportScreen';
import EmergencyScreen from '../screens/EmergencyScreen';
import AlertsScreen from '../screens/AlertsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useAppSelector } from '../store';
import { Colors, BorderRadius, Typography } from '../theme';

export type MainTabParamList = {
  Home: undefined;
  Map: undefined;
  Report: undefined;
  Emergency: undefined;
  Alerts: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabConfig = {
  name: keyof MainTabParamList;
  icon: string;
  label: string;
};

const TABS: TabConfig[] = [
  { name: 'Home', icon: 'home', label: 'Home' },
  { name: 'Map', icon: 'map', label: 'Map' },
  { name: 'Report', icon: 'alert-plus', label: 'Report' },
  { name: 'Emergency', icon: 'phone-alert', label: 'SOS' },
  { name: 'Alerts', icon: 'bell', label: 'Alerts' },
  { name: 'Profile', icon: 'account', label: 'Profile' },
];

import { selectUnreadAlertsCount } from '../store/slices/alertsSlice';

const MainTabNavigator: React.FC = () => {
  const unreadCount = useAppSelector(selectUnreadAlertsCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const tabCfg = TABS.find(t => t.name === route.name);
        const isEmergency = route.name === 'Emergency';
        const isReport = route.name === 'Report';
        return {
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: isEmergency ? Colors.dangerLight : Colors.primaryLight,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarShowLabel: true,
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: ({ color, focused }) => {
            const size = isEmergency ? 28 : 22;
            if (isEmergency) {
              return (
                <View style={[styles.sosTab, focused && styles.sosTabActive]}>
                  <Icon name="phone-alert" size={24} color={Colors.white} />
                </View>
              );
            }
            return (
              <View>
                <Icon name={tabCfg?.icon ?? 'circle'} size={size} color={color} />
                {route.name === 'Alerts' && unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                )}
              </View>
            );
          },
          tabBarLabel: ({ color }) =>
            isEmergency ? (
              <Text style={[styles.tabLabel, { color: Colors.dangerLight }]}>SOS</Text>
            ) : (
              <Text style={[styles.tabLabel, { color }]}>{tabCfg?.label}</Text>
            ),
        };
      }}>
      {TABS.map(tab => (
        <Tab.Screen key={tab.name} name={tab.name} component={getScreen(tab.name)} />
      ))}
    </Tab.Navigator>
  );
};

function getScreen(name: keyof MainTabParamList) {
  const map: Record<keyof MainTabParamList, React.ComponentType<any>> = {
    Home: HomeScreen,
    Map: MapScreen,
    Report: ReportScreen,
    Emergency: EmergencyScreen,
    Alerts: AlertsScreen,
    Profile: ProfileScreen,
  };
  return map[name];
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBar,
    borderTopColor: Colors.tabBarBorder,
    borderTopWidth: 1,
    height: 64,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabLabel: { ...Typography.caption, fontSize: 10, marginTop: 1 },
  sosTab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: Colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  },
  sosTabActive: { backgroundColor: Colors.dangerLight },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: Colors.danger,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: Colors.white, fontSize: 9, fontWeight: '700' },
});

export default MainTabNavigator;
