import type { TimelineTask, TravelProfile } from './types';

const daysBefore = (isoDate: string, days: number) => {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
};

export function buildTimeline(profile: TravelProfile): TimelineTask[] {
  return [
    { id: 'chip-verification', title: '核验芯片信息是否适用', dueDate: daysBefore(profile.departureDate, 120), sourceIds: ['ec-pet-entry'], status: 'upcoming' },
    { id: 'rabies-vaccine-check', title: '核验狂犬病疫苗要求是否适用', dueDate: daysBefore(profile.departureDate, 90), sourceIds: ['ec-pet-entry'], status: 'upcoming' },
    { id: 'health-certificate', title: '确认健康证明要求是否适用', dueDate: daysBefore(profile.departureDate, 10), sourceIds: ['ec-pet-entry'], status: 'upcoming' },
    { id: 'original-document-packing', title: '整理原件文件', dueDate: daysBefore(profile.departureDate, 1), sourceIds: [], status: 'upcoming' },
  ];
}
