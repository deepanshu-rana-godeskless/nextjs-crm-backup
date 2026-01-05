export const buildSocketPayload = (
  channel: "sms" | "whatsApp" | "chat" | "visit_chat",
  message: string,
  ticketID: number,
  receiverID: number | undefined,
  attachmentId?: number,
  fileSize?: number,
  kbId?: number,
  kbMail?: boolean,
  visitId?: number
) => {
  if (channel === "sms") {
    return {
      ticket: ticketID,
      message_text: message.trim(),
      receiver_id: receiverID,
      source: "sms",
      share_kb: fileSize,
      sender_role: "Dispatcher",
      receiver_role: "Normal User",
      attachment_id: attachmentId,
    };
  }

  if (channel === "whatsApp") {
    return {
      ticket: ticketID,
      message_text: message.trim(),
      receiver_id: receiverID,
      source: "whatsApp",
      share_kb: fileSize,
      sender_role: "Dispatcher",
      receiver_role: "Normal User",
      attachment_id: attachmentId,
    };
  }

  /** 🔥 VISIT CHAT (Field Agent ↔ Dispatcher) */
  if (channel === "visit_chat") {
    if (!visitId || !ticketID || !receiverID) {
      console.error("[VISIT CHAT] Missing required fields", {
        ticketID,
        visitId,
        receiverID,
      });
      return null;
    }

    return {
      ticket: ticketID,              // ✅ REQUIRED
      message: message.trim(),
      sender_role: "Dispatcher",
      receiver_id: receiverID,       // ✅ REQUIRED
      visit: visitId,                // ✅ REQUIRED
      receiver_role: "Field Agent",
      type: "fr_2_d_message",
      attachment: attachmentId ?? undefined,
    };
  }


  /** Existing customer chat */
  if (channel === "chat") {
    if (!ticketID || !receiverID) {
      console.error("[CHAT] Missing ticket or receiver", {
        ticketID,
        receiverID,
      });
      return null;
    }

    return {
      ticket: ticketID,                // ✅ REQUIRED
      message: message.trim(),
      sender_role: "Dispatcher",
      receiver_id: receiverID,         // ✅ REQUIRED
      receiver_role: "Normal User",
      type: "d_to_c_message",
      attachment: attachmentId ?? undefined,
    };
  }

};