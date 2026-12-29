let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    socket.on('join:clinic', (clinicId) => {
      if (clinicId) {
        socket.join(`clinic:${clinicId}`);
      }
    });

    socket.on('leave:clinic', (clinicId) => {
      if (clinicId) {
        socket.leave(`clinic:${clinicId}`);
      }
    });

    socket.on('join:token', (tokenId) => {
      if (tokenId) {
        socket.join(`token:${tokenId}`);
      }
    });

    socket.on('leave:token', (tokenId) => {
      if (tokenId) {
        socket.leave(`token:${tokenId}`);
      }
    });

    socket.on('join:admin', (clinicId) => {
      if (clinicId) {
        socket.join(`admin:${clinicId}`);
      }
    });

    socket.on('leave:admin', (clinicId) => {
      if (clinicId) {
        socket.leave(`admin:${clinicId}`);
      }
    });
  });

  return ioInstance;
};

export const getIO = () => ioInstance;

export const emitClinicQueueUpdate = (clinicId, payload) => {
  if (!ioInstance || !clinicId) return;
  ioInstance.to(`clinic:${clinicId}`).emit('queue:updated', payload);
  ioInstance.to(`admin:${clinicId}`).emit('admin:queueUpdated', payload);
  ioInstance.emit('clinics:summaryUpdated', {
    clinicId,
    currentlyServingToken: payload.currentlyServingToken,
    waitingCount: payload.stats?.waitingCount ?? 0,
    estimatedWaitForNewMinutes: payload.stats?.estimatedWaitForNewMinutes ?? 0,
    queuePaused: payload.clinic?.queuePaused ?? false,
    isAcceptingTokens: payload.clinic?.isAcceptingTokens ?? true,
  });
};

export const emitTokenUpdate = (tokenId, payload) => {
  if (!ioInstance || !tokenId) return;
  ioInstance.to(`token:${tokenId}`).emit('token:updated', payload);
};
