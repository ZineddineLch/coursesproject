import api from "./api";

export class PaymentService {
  // Pay for a live session registration
  static async payForSession(enrollmentRequestId, cardNumber, cvv) {
    const response = await api.post("/payments/session", {
      enrollmentRequestId,
      cardNumber,
      cvv,
    });
    return response.data.data;
  }

  // Buy a replay session
  static async buyReplay(sessionId, cardNumber, cvv) {
    const response = await api.post("/payments/replay", {
      sessionId,
      cardNumber,
      cvv,
    });
    return response.data.data;
  }

  // Get teacher revenue grand ledger
  static async getTeacherRevenue() {
    const response = await api.get("/payments/revenue");
    return response.data.data;
  }
}
export default PaymentService;
