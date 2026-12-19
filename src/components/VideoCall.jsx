import { useEffect, useRef, useState } from 'react';
import {
  FiLogOut,
  FiMic,
  FiMicOff,
  FiPhoneOff,
  FiVideo,
  FiVideoOff,
} from 'react-icons/fi';
import { formatRoleLabel, getInitials } from '../utils/formatters.js';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export default function VideoCall({
  socket,
  roomId,
  currentUser,
  interview,
  participants,
  onEndCall,
  onLeave,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteSocketIdRef = useRef(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [hasRemoteStream, setHasRemoteStream] = useState(false);
  const [mediaNotice, setMediaNotice] = useState('');
  const [callState, setCallState] = useState('waiting'); // waiting | connecting | connected

  const remoteParticipant = participants.find(
    (p) => String(p.userId) !== String(currentUser?.id)
  );

  const otherUserFallback =
    currentUser?.role === 'interviewer' ? interview?.interviewee : interview?.interviewer;

  const remoteName = remoteParticipant?.name || otherUserFallback?.name || (
    currentUser?.role === 'interviewer' ? 'Waiting for interviewee…' : 'Waiting for interviewer…'
  );
  const remoteRole =
    remoteParticipant?.role ||
    otherUserFallback?.role ||
    (currentUser?.role === 'interviewer' ? 'interviewee' : 'interviewer');

  useEffect(() => {
    let mounted = true;

    async function initMedia() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (mounted) {
          setCamOn(false);
          setMicOn(false);
          setMediaNotice('Camera and microphone are unavailable in this browser.');
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setMediaNotice('');
      } catch {
        if (mounted) {
          setCamOn(false);
          setMicOn(false);
          setMediaNotice('Camera or microphone access was declined. You can still use chat and AI.');
        }
      }
    }

    initMedia();

    return () => {
      mounted = false;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!socket || !roomId) return;

    function createPeerConnection(targetSocketId) {
      if (peerRef.current) {
        peerRef.current.close();
      }
      remoteSocketIdRef.current = targetSocketId;
      const pc = new RTCPeerConnection(ICE_SERVERS);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream && remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
          setHasRemoteStream(true);
          setCallState('connected');
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc:ice-candidate', {
            roomId,
            targetSocketId: remoteSocketIdRef.current,
            candidate: event.candidate,
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setCallState('connected');
        } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
          setHasRemoteStream(false);
          setCallState('waiting');
        }
      };

      peerRef.current = pc;
      return pc;
    }

    const handleUserJoined = async ({ socketId }) => {
      if (!socketId || socketId === socket.id) return;
      try {
        setCallState('connecting');
        const pc = createPeerConnection(socketId);
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        });
        await pc.setLocalDescription(offer);
        socket.emit('webrtc:offer', {
          roomId,
          targetSocketId: socketId,
          offer,
        });
      } catch {
        setCallState('waiting');
      }
    };

    const handleOffer = async ({ fromSocketId, offer }) => {
      if (!offer) return;
      try {
        setCallState('connecting');
        const pc = createPeerConnection(fromSocketId);
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', {
          roomId,
          targetSocketId: fromSocketId,
          answer,
        });
      } catch {
        setCallState('waiting');
      }
    };

    const handleAnswer = async ({ answer }) => {
      if (!peerRef.current || !answer) return;
      try {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      } catch {
        // Ignore stale answer
      }
    };

    const handleIceCandidate = async ({ candidate }) => {
      if (!peerRef.current || !candidate) return;
      try {
        await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Ignore late ICE candidate
      }
    };

    const handleUserLeft = () => {
      setHasRemoteStream(false);
      setCallState('waiting');
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
      }
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }
    };

    socket.on('room:user-joined', handleUserJoined);
    socket.on('webrtc:offer', handleOffer);
    socket.on('webrtc:answer', handleAnswer);
    socket.on('webrtc:ice-candidate', handleIceCandidate);
    socket.on('room:user-left', handleUserLeft);
    socket.on('webrtc:call-ended', handleUserLeft);

    return () => {
      socket.off('room:user-joined', handleUserJoined);
      socket.off('webrtc:offer', handleOffer);
      socket.off('webrtc:answer', handleAnswer);
      socket.off('webrtc:ice-candidate', handleIceCandidate);
      socket.off('room:user-left', handleUserLeft);
      socket.off('webrtc:call-ended', handleUserLeft);
    };
  }, [socket, roomId]);

  const toggleMic = () => {
    const next = !micOn;
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
    }
    setMicOn(next);
    socket?.emit('room:media-state', { roomId, micOn: next, camOn });
  };

  const toggleCam = () => {
    const next = !camOn;
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = next;
      });
    }
    setCamOn(next);
    socket?.emit('room:media-state', { roomId, micOn, camOn: next });
  };

  const localHasVideo = Boolean(localStreamRef.current?.getVideoTracks()?.length) && camOn;

  return (
    <div className="flex flex-col h-full bg-[#061e47] rounded-2xl overflow-hidden border border-[#1f4591]/40">
      {/* Main Video Stage */}
      <div className="flex-1 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0">
        {/* Remote Participant Video */}
        <div className="relative rounded-xl overflow-hidden bg-[#0c2758] border border-white/10 min-h-[220px] flex items-center justify-center">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className={`w-full h-full object-cover ${hasRemoteStream ? 'block' : 'hidden'}`}
          />
          {!hasRemoteStream && (
            <div className="text-center px-6">
              <div className="w-16 h-16 rounded-2xl bg-[#1f4591] text-white font-bold text-xl flex items-center justify-center mx-auto mb-3 border border-[#68a4f1]/30">
                {getInitials(otherUserFallback?.name || remoteParticipant?.name || remoteRole)}
              </div>
              <p className="text-sm font-semibold text-white">{remoteName}</p>
              <p className="text-xs text-[#68a4f1] mt-1">
                {callState === 'connecting'
                  ? 'Connecting video stream…'
                  : remoteParticipant
                  ? `${formatRoleLabel(remoteRole)} joined · Camera off or connecting`
                  : `Share Room ID ${roomId} to connect`}
              </p>
            </div>
          )}

          {/* Bottom overlay scrim with name and mic/cam state */}
          <div className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 bg-gradient-to-t from-[#061e47]/90 via-[#061e47]/45 to-transparent flex items-center justify-between">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-white truncate block">{remoteName}</span>
              <span className="text-[11px] text-[#68a4f1]">{formatRoleLabel(remoteRole)}</span>
            </div>
            {remoteParticipant && (
              <div className="flex items-center gap-2 text-white/90">
                {remoteParticipant.micOn ? (
                  <FiMic className="w-3.5 h-3.5" aria-label="Remote mic on" />
                ) : (
                  <FiMicOff className="w-3.5 h-3.5 text-red-300" aria-label="Remote mic muted" />
                )}
                {remoteParticipant.camOn ? (
                  <FiVideo className="w-3.5 h-3.5" aria-label="Remote camera on" />
                ) : (
                  <FiVideoOff className="w-3.5 h-3.5 text-red-300" aria-label="Remote camera off" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Local Participant Video */}
        <div className="relative rounded-xl overflow-hidden bg-[#0c2758] border border-white/10 min-h-[220px] flex items-center justify-center">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className={`w-full h-full object-cover scale-x-[-1] ${localHasVideo ? 'block' : 'hidden'}`}
          />
          {!localHasVideo && (
            <div className="text-center px-6">
              <div className="w-16 h-16 rounded-2xl bg-[#2b6ad0] text-white font-bold text-xl flex items-center justify-center mx-auto mb-3">
                {getInitials(currentUser?.name)}
              </div>
              <p className="text-sm font-semibold text-white">{currentUser?.name} (You)</p>
              <p className="text-xs text-[#68a4f1] mt-1">Camera is turned off</p>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 bg-gradient-to-t from-[#061e47]/90 via-[#061e47]/45 to-transparent flex items-center justify-between">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-white truncate block">
                {currentUser?.name} (You)
              </span>
              <span className="text-[11px] text-[#68a4f1]">{formatRoleLabel(currentUser?.role)}</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              {micOn ? (
                <FiMic className="w-3.5 h-3.5" aria-label="Microphone on" />
              ) : (
                <FiMicOff className="w-3.5 h-3.5 text-red-300" aria-label="Microphone muted" />
              )}
              {camOn ? (
                <FiVideo className="w-3.5 h-3.5" aria-label="Camera on" />
              ) : (
                <FiVideoOff className="w-3.5 h-3.5 text-red-300" aria-label="Camera off" />
              )}
            </div>
          </div>
        </div>
      </div>

      {mediaNotice && (
        <div className="px-5 pb-2 text-center text-xs text-[#68a4f1]">
          {mediaNotice}
        </div>
      )}

      {/* Bottom Controls */}
      <div className="px-5 py-4 border-t border-white/10 bg-[#061e47] flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={toggleMic}
          aria-pressed={!micOn}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
            micOn
              ? 'bg-white/10 text-white hover:bg-white/20'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          {micOn ? <FiMic className="w-4 h-4" aria-hidden="true" /> : <FiMicOff className="w-4 h-4" aria-hidden="true" />}
          <span>{micOn ? 'Mute Mic' : 'Unmute Mic'}</span>
        </button>

        <button
          type="button"
          onClick={toggleCam}
          aria-pressed={!camOn}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
            camOn
              ? 'bg-white/10 text-white hover:bg-white/20'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          {camOn ? <FiVideo className="w-4 h-4" aria-hidden="true" /> : <FiVideoOff className="w-4 h-4" aria-hidden="true" />}
          <span>{camOn ? 'Turn Off Camera' : 'Turn On Camera'}</span>
        </button>

        <button
          type="button"
          onClick={onEndCall}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors whitespace-nowrap"
        >
          <FiPhoneOff className="w-4 h-4" aria-hidden="true" />
          <span>End Call</span>
        </button>

        <button
          type="button"
          onClick={onLeave}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#1f4591] hover:bg-[#2b6ad0] text-white transition-colors whitespace-nowrap"
        >
          <FiLogOut className="w-4 h-4" aria-hidden="true" />
          <span>Leave Interview</span>
        </button>
      </div>
    </div>
  );
}
