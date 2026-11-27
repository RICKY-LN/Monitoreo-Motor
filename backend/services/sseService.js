// Lista de clientes web conectados al stream de Server-Sent Events
let clientesSSE = [];

export const registrarClienteSSE = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const clienteId = Date.now();
  clientesSSE.push({ id: clienteId, res });

  // Limpiar conexión cuando el usuario cierre el navegador
  req.on('close', () => {
    clientesSSE = clientesSSE.filter((c) => c.id !== clienteId);
  });
};

export const emitirEventoSSE = (datos) => {
  const payload = `data: ${JSON.stringify(datos)}\n\n`;
  clientesSSE.forEach((cliente) => cliente.res.write(payload));
};