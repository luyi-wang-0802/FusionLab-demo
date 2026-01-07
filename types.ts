export enum ViewState {
  STORY = 'story',
  TOUR = 'tour',
  THREE_D_VIEWER = 'three_d_viewer',
  EVENT = 'event',
  BOOKING = 'booking',
  SMART_BUILDING = 'smart_building'
}

export interface NavItem {
  id: ViewState;
  label: string;
}

export interface SectionProps {
  isActive: boolean;
}