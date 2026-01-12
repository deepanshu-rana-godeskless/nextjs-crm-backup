import React from 'react';
import { Timeline } from 'antd';
import { Settings } from 'lucide-react';
import Image from 'next/image';

const logsData = [
  {
    date: 'Wed, 06 Aug, 2025',
    entries: [
      {
        time: '11:14 AM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/assets/ethan-harrison.png',
        action: 'Disassociated Asset Consumable asset',
        type: 'user',
      },
      {
        time: '11:14 AM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/assets/ethan-harrison.png',
        action: 'Disassociated Asset Consumable asset',
        type: 'user',
      },
    ],
  },
  {
    date: 'Fri, 01 Aug, 2025',
    entries: [
      {
        time: '5:02 PM',
        user: 'System',
        avatar: '/fieldlink/assets/isra-logo.png',
        action:
          'Executed webhook in Asset Operations on Tickets workflow. Node name - Trigger webhook. Result - Failed. Attempt No - 4',
        type: 'system',
      },
      {
        time: '4:45 PM',
        user: 'System',
        avatar: '/fieldlink/assets/isra-logo.png',
        action:
          'Executed webhook in Asset Operations on Tickets workflow. Node name - Trigger webhook. Result - Failed. Attempt No - 3',
        type: 'system',
      },
      {
        time: '4:36 PM',
        user: 'System',
        avatar: '/fieldlink/assets/isra-logo.png',
        action:
          'Executed webhook in Asset Operations on Tickets workflow. Node name - Trigger webhook. Result - Failed. Attempt No - 2',
        type: 'system',
      },
      {
        time: '4:31 PM',
        user: 'System',
        avatar: '/fieldlink/assets/isra-logo.png',
        action:
          'Executed webhook in Asset Operations on Tickets workflow. Node name - Trigger webhook. Result - Failed. Attempt No - 1',
        type: 'system',
      },
      {
        time: '4:28 PM',
        user: 'System',
        avatar: '/fieldlink/assets/isra-logo.png',
        action:
          'Executed webhook in Asset Operations on Tickets workflow. Node name - Trigger webhook. Result - Failed',
        type: 'system',
      },
      {
        time: '4:28 PM',
        user: 'System',
        avatar: '/fieldlink/assets/isra-logo.png',
        action:
          'Executed Asset Operations on Tickets workflow from Associated asset is added event Triggered Webhook Workflow Ends',
        type: 'system',
      },
      {
        time: '4:28 PM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/assets/ethan-harrison.png',
        action: 'Associated Asset Consumable asset',
        type: 'user',
      },
      {
        time: '4:28 PM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/assets/ethan-harrison.png',
        action: 'Added a private note',
        type: 'user',
      },
      {
        time: '4:25 PM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/assets/ethan-harrison.png',
        action: 'Disassociated Asset Consumable asset',
        type: 'user',
      },
      {
        time: '4:25 PM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/assets/ethan-harrison.png',
        action: 'Added a private note',
        type: 'user',
      },
      {
        time: '4:25 PM',
        user: 'Ethan Harrison',
        avatar: '/fieldlink/public/assets/ethan-harrison.png',
        action:
          'Added child ticket Child ticket: Ac installation issue(#INC-19696)',
        type: 'user',
      },
    ],
  },
];

const IconWrapper = ({ children }: { children: React.ReactNode }) => (
  <span
    style={{
      width: 32,
      height: 32,
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {children}
  </span>
);

const LogsView = () => (
  <div style={{ padding: 16, maxWidth: 700, margin: '0 auto' }}>
    {logsData.map((group) => (
      <div key={group.date} style={{ marginBottom: 32 }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: '1.1rem',
            marginBottom: 20,
          }}
        >
          {group.date}
        </div>

        <Timeline
          mode="left"
          items={group.entries.map((entry) => ({
            label: (
      <span
        style={{
          display: 'inline-block',
          width: 80,
          fontSize: '1rem',
          color: '#888',
          textAlign: 'left',
          fontWeight: 600,
        }}
      >
        {entry.time}
      </span>
    ),
            color: entry.type === 'system' ? 'blue' : 'green',

            dot:
              entry.type === 'system' ? (
                <span style={{ 
                  width: 40, 
                  height: 40, 
                  borderRadius: '50%', 
                  backgroundImage: `url(${entry.avatar})`, 
                  backgroundSize: 'contain', 
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  backgroundColor: '#f5f5f5',
                  border: '2px solid #fff', 
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  display: 'inline-block',
                  flexShrink: 0
                }} />
              ) : (
                <span style={{ 
                  width: 50, 
                  height: 50, 
                  borderRadius: '50%', 
                  backgroundImage: `url(${entry.avatar})`, 
                  backgroundSize: 'contain', 
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  backgroundColor: '#f5f5f5',
                  border: '2px solid #fff', 
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  display: 'inline-block',
                  flexShrink: 0
                }} />
              ),

            children: (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  minHeight: 48,
                }}
              >
                {/* Time
                <span
                  style={{
                    width: 80,
                    fontSize: '1rem',
                    color: '#888',
                    textAlign: 'right',
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {entry.time}
                </span> */}

                {/* Content */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      fontWeight: 500,
                      fontSize: '1.05rem',
                      marginBottom: 2,
                      marginLeft: 12,
                    }}
                  >
                    {entry.user}
                  </span>

                  <span
                    style={{
                      fontSize: '0.95rem',
                      color: '#333',
                      maxWidth: 420,
                      marginLeft: 12,
                    }}
                  >
                    {entry.action}
                  </span>
                </div>
              </div>
            ),
          }))}
        />
      </div>
    ))}
  </div>
);

export default LogsView;
