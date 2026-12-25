import { ChatConversation } from '../types/rental';

const now = Date.now();
const min = 60 * 1000;
const hour = 60 * min;

function dateOffset(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createSeedChats(): ChatConversation[] {
  const lendingStart = dateOffset(1);
  const lendingEnd = dateOffset(3);
  const rentingStart = dateOffset(2);
  const rentingEnd = dateOffset(4);

  return [
    {
      id: 'chat-seed-lending-1',
      itemId: 'rentit-seed-1',
      role: 'lending',
      otherName: 'Hamza Tariq',
      otherPhone: '0300 4128910',
      itemTitle: 'Sony A7 III Mirrorless Camera + 50mm Lens',
      itemCategory: 'Electronics & Home Appliances',
      thumbnailUrl: '/src/assets/images/sony_a7iii_camera_1798218310411.jpg',
      dailyRate: 4500,
      deposit: 25000,
      startDate: lendingStart,
      endDate: lendingEnd,
      days: 2,
      rentTotal: 9000,
      unreadCount: 1,
      decision: 'none',
      updatedAt: now - 18 * min,
      messages: [
        {
          id: 'msg-seed-l-1',
          sender: 'them',
          text: 'Assalam o Alaikum! I need this camera for a weekend shoot in Gulberg. Is it available for these dates?',
          timestamp: now - 25 * min,
        },
        {
          id: 'msg-seed-l-2',
          sender: 'them',
          text: 'I can bring my original CNIC and security deposit at pickup.',
          timestamp: now - 18 * min,
        },
      ],
    },
    {
      id: 'chat-seed-renting-1',
      itemId: 'rentit-seed-3',
      role: 'renting',
      otherName: 'Ayesha Malik',
      otherPhone: '0333 9281405',
      itemTitle: 'Epson Full HD Projector + 100" Screen',
      itemCategory: 'Electronics & Home Appliances',
      thumbnailUrl: '/src/assets/images/epson_hd_projector_1798218311324.jpg',
      dailyRate: 3000,
      deposit: 12000,
      startDate: rentingStart,
      endDate: rentingEnd,
      days: 2,
      rentTotal: 6000,
      unreadCount: 0,
      decision: 'none',
      updatedAt: now - 3 * hour,
      messages: [
        {
          id: 'msg-seed-r-1',
          sender: 'me',
          text: 'Hi Ayesha! Is the Epson projector and 100" screen free for a rooftop movie night this weekend?',
          timestamp: now - 4 * hour,
        },
        {
          id: 'msg-seed-r-2',
          sender: 'them',
          text: 'Yes, it is available! Let me know when you want to pick it up.',
          timestamp: now - 3 * hour,
        },
      ],
    },
  ];
}
