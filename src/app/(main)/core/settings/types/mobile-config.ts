export type MobileConfig = {
  location_tracking: {
    map_enabled: boolean;
    is_geofence_enabled: boolean;
    geofence_enabled: {
      geofence_radius: number;
    };
    distance_parameter: {
      is_km: boolean;
      is_miles: boolean;
    };
  };

  calender_sync: {
    is_google_sync: boolean;
    is_outlook_sync: boolean;
  };

  user_license_agreement: boolean;

  team_member_enabled: {
    team_member_with_log: boolean;
    team_member_with_map: boolean;
    team_member_with_calender: boolean;
  };
};
