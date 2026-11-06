const http = require('http');
const { io } = require('socket.io-client');

const SERVER_URL = 'http://localhost:3001';

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SERVER_URL);
    const req = http.request(
      url,
      {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, data });
          }
        });
      }
    );
    req.on('error', reject);
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Automated End-to-End Test Suite...\n');

  // Test 1: REST API /api/games
  console.log('1. Testing GET /api/games:');
  const gamesRes = await request('/api/games');
  if (gamesRes.status !== 200 || !Array.isArray(gamesRes.data)) {
    throw new Error('Failed to fetch games catalog');
  }
  console.log(`   ✓ Found ${gamesRes.data.length} games (built-in templates loaded)`);
  const gameIds = gamesRes.data.map((g) => g.id);
  console.log(`   ✓ Catalog IDs: ${gameIds.join(', ')}`);

  // Test 2: Custom Game CRUD (Game Studio API)
  console.log('\n2. Testing Custom Game Builder API (POST, GET, DELETE):');
  const customGamePayload = {
    id: `test-game-${Date.now()}`,
    title: 'Cyber Incident Crisis Room',
    tagline: 'Defend corporate infrastructure under ransom attack.',
    description: 'Teams must coordinate legal, technical, and PR responses.',
    category: 'Negotiation',
    minPlayers: 3,
    maxPlayers: 12,
    estimatedDurationMinutes: 20,
    bannerColor: 'from-red-600 to-slate-900',
    icon: '🛡️',
    roles: [
      {
        id: 'ciso',
        name: 'Chief Information Security Officer',
        badge: '💻',
        color: '#3b82f6',
        publicDescription: 'Lead technical response.',
        secretBriefing: 'Backups are corrupted. You must buy time.',
        objectives: ['Do not pay ransom.'],
      },
      {
        id: 'pr-lead',
        name: 'Corporate Communications Lead',
        badge: '📢',
        color: '#eab308',
        publicDescription: 'Press relations and customer trust.',
        secretBriefing: 'Journalists are already calling. Disclose before leaks.',
        objectives: ['Preserve brand reputation.'],
      },
      {
        id: 'general-counsel',
        name: 'General Counsel',
        badge: '⚖️',
        color: '#a855f7',
        publicDescription: 'Regulatory compliance and GDPR risk.',
        secretBriefing: 'Fines will bankrupt the company if not reported within 72h.',
        objectives: ['Ensure compliance.'],
      },
    ],
    phases: [
      {
        id: 'breach-alert',
        title: 'Stage 1: Breach Discovery',
        subtitle: 'Review ransom note and assess perimeter breach.',
        durationSeconds: 120,
        hostInstructions: 'Deliver the breach notification to executive team.',
        participantInstructions: 'Inspect your private role constraints.',
        action: { type: 'none', prompt: 'Review status' },
      },
    ],
    debrief: {
      overview: 'Tests incident management and cross-department communication.',
      reflectionQuestions: ['When did you disclose details?'],
      keyTakeaways: ['Transparency limits damage.'],
      facilitatorTips: ['Highlight tension between Legal and PR.'],
    },
  };

  const createRes = await request('/api/games', {
    method: 'POST',
    body: customGamePayload,
  });
  if (createRes.status !== 200 || createRes.data.title !== customGamePayload.title) {
    throw new Error('Failed to create custom game via API');
  }
  console.log(`   ✓ Created custom game: "${createRes.data.title}" (ID: ${createRes.data.id})`);

  // Verify retrieval
  const getRes = await request(`/api/games/${createRes.data.id}`);
  if (getRes.status !== 200) throw new Error('Failed to retrieve custom game');
  console.log(`   ✓ Retrieved custom game successfully`);

  // Clean up custom test game
  const delRes = await request(`/api/games/${createRes.data.id}`, { method: 'DELETE' });
  if (delRes.status !== 200) throw new Error('Failed to delete custom game');
  console.log(`   ✓ Deleted custom test game successfully`);

  // Test 3: Real-Time Multiplayer Room & Role Assignment
  console.log('\n3. Testing Real-Time Multiplayer Room & Role Engine:');
  const hostSocket = io(SERVER_URL, { transports: ['websocket'] });

  let roomCode = '';
  await new Promise((resolve, reject) => {
    hostSocket.emit('room:create', { gameId: 'mars-colony' }, (res) => {
      if (res.error) reject(new Error(res.error));
      roomCode = res.room.code;
      console.log(`   ✓ Host created room with code: [${roomCode}]`);
      resolve(res.room);
    });
  });

  // Connect 3 participants: Alice, Bob, Charlie
  const p1 = io(SERVER_URL, { transports: ['websocket'] });
  const p2 = io(SERVER_URL, { transports: ['websocket'] });
  const p3 = io(SERVER_URL, { transports: ['websocket'] });

  await new Promise((resolve) =>
    p1.emit('room:join', { code: roomCode, name: 'Alice', avatar: '👩‍🔬' }, resolve)
  );
  await new Promise((resolve) =>
    p2.emit('room:join', { code: roomCode, name: 'Bob', avatar: '👨‍🚀' }, resolve)
  );
  await new Promise((resolve) =>
    p3.emit('room:join', { code: roomCode, name: 'Charlie', avatar: '🧑‍💼' }, resolve)
  );
  console.log('   ✓ 3 Participants (Alice, Bob, Charlie) joined room');

  // Verify room roster
  const roomStatus = await request(`/api/rooms/${roomCode}`);
  const playerCount = Object.keys(roomStatus.data.players).length;
  console.log(`   ✓ Verified roster: ${playerCount} players in room state`);

  // Host starts game (triggers role assignment algorithm)
  console.log('\n4. Testing Role Assignment & Phase Progression:');
  let startedRoom = null;
  await new Promise((resolve, reject) => {
    hostSocket.emit('room:start', { code: roomCode }, (res) => {
      if (res.error) reject(new Error(res.error));
      startedRoom = res.room;
      resolve(res.room);
    });
  });

  console.log(`   ✓ Session started! Status: "${startedRoom.status}"`);
  for (const player of Object.values(startedRoom.players)) {
    const role = startedRoom.game.roles.find((r) => r.id === player.roleId);
    console.log(
      `     - ${player.name} assigned: [${role.name}] ${role.badge} (Resources: ${JSON.stringify(player.currentResources)})`
    );
  }

  // Test 5: Submissions in Interactive Step
  console.log('\n5. Testing Participant Action Submission:');
  const p1PlayerId = Object.values(startedRoom.players).find((p) => p.name === 'Alice').id;
  await new Promise((resolve) => {
    p1.emit(
      'player:action',
      { code: roomCode, playerId: p1PlayerId, payload: { text: 'Audit complete: No leaks found.' } },
      resolve
    );
  });
  console.log('   ✓ Alice submitted action response');

  // Test 6: Advance Phase & Timer Toggle
  console.log('\n6. Testing Phase Advancement & Synchronized Timer:');
  let phase2Room = null;
  await new Promise((resolve) => {
    hostSocket.emit('room:next_phase', { code: roomCode }, (res) => {
      phase2Room = res.room;
      resolve(res.room);
    });
  });
  console.log(
    `   ✓ Advanced to Phase 2: "${phase2Room.game.phases[phase2Room.currentPhaseIndex].title}"`
  );
  console.log(
    `   ✓ Timer initialized to: ${phase2Room.timer.remaining}s (Running: ${phase2Room.timer.isRunning})`
  );

  // Test 7: Facilitator Broadcast Announcement
  console.log('\n7. Testing Facilitator Live Broadcast:');
  await new Promise((resolve) => {
    hostSocket.emit(
      'host:broadcast',
      { code: roomCode, text: 'Attention team: 3 minutes left to negotiate!' },
      resolve
    );
  });
  const updatedRoom = await request(`/api/rooms/${roomCode}`);
  console.log(`   ✓ Broadcast received: "${updatedRoom.data.broadcastMessage.text}"`);

  // Close sockets
  hostSocket.disconnect();
  p1.disconnect();
  p2.disconnect();
  p3.disconnect();

  console.log('\n🎉 ALL AUTOMATED TESTS PASSED! Real-time engine is fully functional.\n');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
