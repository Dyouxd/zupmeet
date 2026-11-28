import { AccessToken } from 'livekit-server-sdk';

export async function createRoomToken(roomName: string, username: string, isAdmin = false) {
  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
    { identity: username, ttl: '6h' }
  );
  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
  });
  return await at.toJwt();
}