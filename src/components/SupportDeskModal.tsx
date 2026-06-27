import React, { useState } from "react";
import { HelpCircle, Mail, User, MapPin, Send, CheckCircle } from "lucide-react";

interface SupportDeskModalProps {
  onClose: () => void;
}

interface Inquiry {
  id: string;
  time: string;
  category: string;
  text: string;
  status: "Pending Investigation" | "Assigned Review";
}

export default function SupportDeskModal({ onClose }: SupportDeskModalProps) {
  const [inquiryText, setInquiryText] = useState("");
  const [category, setCategory] = useState("Hardware Sensor Calibration");
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryText.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const newInq: Inquiry = {
        id: `inq-${Math.floor(1000 + Math.random() * 9000)}`,
        time: "Just now",
        category,
        text: inquiryText,
        status: "Pending Investigation"
      };
      setInquiries([newInq, ...inquiries]);
      setInquiryText("");
      setIsSubmitting(false);
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 4000);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#bec8ca] w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-auto max-h-[90vh]">
        
        {/* Left Side: Contact Information Banner */}
        <div className="bg-[#00535b] text-white p-6 md:w-2/5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="p-3 bg-white/10 rounded-2xl w-12 h-12 flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-[#82d3de]" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-lg font-display tracking-tight">Support Desk</h3>
              <p className="text-white/80 text-[11px] leading-relaxed">
                Connect directly with our dedicated hardware technicians and agricultural veterinary assistance dispatch operators.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-[#82d3de] shrink-0 mt-0.5" />
              <div className="text-[11px]">
                <strong className="block text-white text-left">Technical Support Dispatch</strong>
                <span className="text-white/80 block text-left">VetMeds Support AI Desk</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#82d3de] shrink-0 mt-0.5" />
              <div className="text-[11px]">
                <strong className="block text-white text-left">Support Email</strong>
                <span className="text-white/80 select-all block text-left">support@vetmeds.ai</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#82d3de] shrink-0 mt-0.5" />
              <div className="text-[11px]">
                <strong className="block text-white text-left">Engineering Hub Location</strong>
                <span className="text-white/80 block text-left font-sans">Chandrapur, Maharashtra, India</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-white/10 rounded-xl space-y-1 text-[#82d3de] text-[10px] leading-relaxed text-left">
            <strong>✓ Continuous Diagnostics</strong>
            <p className="text-white/80">
              Sensor status streams are analyzed 24/7. Mastitis and thermal alarms flag veterinary dispatches automatically.
            </p>
          </div>
        </div>

        {/* Right Side: Interactive Inquiry Portal */}
        <div className="p-6 md:w-3/5 flex flex-col space-y-4 overflow-y-auto">
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#00535b]">Post Service Inquiry</h4>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 font-bold text-sm cursor-pointer px-1.5 py-0.5 rounded-lg"
            >
              ✕
            </button>
          </div>

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 rounded-xl p-3 text-[11px] flex items-center gap-2 animate-bounce">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Your service ticket was received and assigned to Technical Support Dispatch. Check logs below!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Inquiry Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#f1f4f4] p-2 rounded-lg border border-[#bec8ca] text-xs font-semibold text-gray-800 focus:outline-none"
              >
                <option value="Hardware Sensor Calibration">Hardware Sensor Calibration</option>
                <option value="Google & Operators Account Access">Google & Operators Account Access</option>
                <option value="Paw Bot AI Diagnostic System Logs">Paw Bot AI Diagnostic System Logs</option>
                <option value="Fever Mastitis Epidemic Protocol Dispatch">Fever Mastitis Epidemic Protocol Dispatch</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Describe symptoms or telemetry concern</label>
              <textarea
                value={inquiryText}
                onChange={(e) => setInquiryText(e.target.value)}
                rows={3}
                placeholder="Type your question or detail whatever sensor, camera feature, thermal logs, or Google connection is troubleshooting..."
                className="w-full bg-white p-2.5 rounded-xl border border-[#bec8ca] text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#00535b] hover:bg-[#00535b]/90 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Generating Service Ticket...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmit Support Ticket</span>
                </>
              )}
            </button>
          </form>

          {/* Active inquiry ticket logs list */}
          <div className="space-y-2 pt-2 flex-grow overflow-y-auto">
            <span className="text-[10px] uppercase font-bold text-gray-500 block text-left">Operator Inquiry Log (This Session)</span>
            <div className="space-y-2 max-h-[140px] overflow-y-auto">
              {inquiries.map((inq) => (
                <div key={inq.id} className="bg-[#f1f4f4] p-2.5 rounded-xl border border-[#bec8ca]/60 text-[11px] space-y-1 text-left">
                  <div className="flex justify-between text-[9px] font-bold text-[#00535b]">
                    <span>Ticket ID: {inq.id} • {inq.category}</span>
                    <span className="bg-[#00535b]/10 px-1.5 py-0.5 rounded text-[8px]">{inq.status}</span>
                  </div>
                  <p className="text-gray-700 leading-normal italic">"{inq.text}"</p>
                  <span className="block text-[8px] text-gray-400 font-mono text-right">{inq.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
