import React, { useState } from 'react';
import { Mail, Send, Plus, X, AlertCircle, CheckCircle, Upload, FileText, Paperclip, MessageCircle, Settings, Users } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function BulkMessagingApp() {
  const [mode, setMode] = useState('email'); // 'email' or 'whatsapp'
  const [recipients, setRecipients] = useState([]);
  const [currentContact, setCurrentContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [whatsappDelay, setWhatsappDelay] = useState(3);

  const addContact = () => {
    const contact = currentContact.trim();
    if (mode === 'email') {
      if (contact && isValidEmail(contact)) {
        if (!recipients.includes(contact)) {
          setRecipients([...recipients, contact]);
          setCurrentContact('');
          setStatus(null);
        } else {
          setStatus({ type: 'error', text: 'Email already added' });
        }
      } else {
        setStatus({ type: 'error', text: 'Please enter a valid email' });
      }
    } else {
      if (contact && isValidPhone(contact)) {
        const formatted = formatPhone(contact);
        if (!recipients.includes(formatted)) {
          setRecipients([...recipients, formatted]);
          setCurrentContact('');
          setStatus(null);
        } else {
          setStatus({ type: 'error', text: 'Phone number already added' });
        }
      } else {
        setStatus({ type: 'error', text: 'Please enter a valid phone number (with country code)' });
      }
    }
  };

  const removeContact = (contactToRemove) => {
    setRecipients(recipients.filter(contact => contact !== contactToRemove));
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    return /^\+?[1-9]\d{7,14}$/.test(cleaned);
  };

  const formatPhone = (phone) => {
    return phone.replace(/[\s\-\(\)]/g, '');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addContact();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        const contacts = [];
        jsonData.forEach((row) => {
          row.forEach((cell) => {
            const cellStr = String(cell).trim();
            if (mode === 'email' && isValidEmail(cellStr)) {
              if (!recipients.includes(cellStr) && !contacts.includes(cellStr)) {
                contacts.push(cellStr);
              }
            } else if (mode === 'whatsapp' && isValidPhone(cellStr)) {
              const formatted = formatPhone(cellStr);
              if (!recipients.includes(formatted) && !contacts.includes(formatted)) {
                contacts.push(formatted);
              }
            }
          });
        });

        if (contacts.length > 0) {
          setRecipients([...recipients, ...contacts]);
          setStatus({ type: 'success', text: `Added ${contacts.length} contact(s) from Excel file` });
        } else {
          setStatus({ type: 'error', text: `No valid ${mode === 'email' ? 'emails' : 'phone numbers'} found in the Excel file` });
        }
      } catch (error) {
        setStatus({ type: 'error', text: 'Error reading Excel file. Please check the format.' });
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleAttachments = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => ({
      name: file.name,
      size: (file.size / 1024).toFixed(2),
      file: file
    }));
    setAttachments([...attachments, ...newAttachments]);
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const sendWhatsAppMessages = () => {
    if (recipients.length === 0) {
      setStatus({ type: 'error', text: 'Please add at least one phone number' });
      return;
    }
    if (!message.trim()) {
      setStatus({ type: 'error', text: 'Please add a message' });
      return;
    }

    setStatus({ 
      type: 'success', 
      text: `Opening WhatsApp for ${recipients.length} recipient(s)...` 
    });

    let index = 0;
    const sendNext = () => {
      if (index < recipients.length) {
        const phone = recipients[index].replace(/\+/g, '');
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;
        
        window.open(whatsappUrl, '_blank');
        
        index++;
        if (index < recipients.length) {
          setTimeout(sendNext, whatsappDelay * 1000);
        } else {
          setStatus({ 
            type: 'success', 
            text: 'All WhatsApp messages opened! Please send each message manually.' 
          });
        }
      }
    };

    sendNext();
  };

  const sendEmails = () => {
    if (recipients.length === 0) {
      setStatus({ type: 'error', text: 'Please add at least one recipient' });
      return;
    }
    if (!subject.trim()) {
      setStatus({ type: 'error', text: 'Please add a subject line' });
      return;
    }
    if (!message.trim()) {
      setStatus({ type: 'error', text: 'Please add a message' });
      return;
    }

    const brandedMessage = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
    .logo { font-size: 32px; font-weight: bold; margin: 0; }
    .tagline { font-size: 14px; margin: 5px 0 0 0; opacity: 0.9; }
    .content { background: #ffffff; padding: 30px; }
    .message { white-space: pre-wrap; margin: 20px 0; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; }
    .footer-text { color: #666; font-size: 12px; margin: 5px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="logo">⚡ ACUTE</h1>
      <p class="tagline">Excellence in Every Detail</p>
    </div>
    <div class="content">
      <div class="message">${message.replace(/\n/g, '<br>')}</div>
    </div>
    <div class="footer">
      <p class="footer-text">This email was sent by <strong>Acute</strong></p>
      <p class="footer-text">© ${new Date().getFullYear()} Acute. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;

    const recipientsList = recipients.join('\n');
    const copyText = `RECIPIENTS (BCC):\n${recipientsList}\n\nSUBJECT:\n${subject}\n\nBRANDED HTML TEMPLATE:\n${brandedMessage}`;

    navigator.clipboard.writeText(copyText).then(() => {
      alert(
        `✅ Email details copied to clipboard!\n\n` +
        `📋 What's copied:\n` +
        `• ${recipients.length} recipient email(s)\n` +
        `• Subject line\n` +
        `• Branded HTML template\n\n` +
        `📧 Next Steps:\n` +
        `1. Open Gmail/Outlook\n` +
        `2. Click "Compose"\n` +
        `3. Add recipients to BCC field\n` +
        `4. Add subject line\n` +
        `5. Switch to HTML view\n` +
        `6. Paste the HTML template\n` +
        `7. Attach your ${attachments.length} file(s)\n` +
        `8. Send!\n\n` +
        `💡 Tip: Save this as a draft template for future use!`
      );
      setStatus({ type: 'success', text: 'Email template copied! Follow the instructions shown.' });
    }).catch(() => {
      setStatus({ type: 'error', text: 'Failed to copy to clipboard' });
    });
  };

  const handleSend = () => {
    if (mode === 'email') {
      sendEmails();
    } else {
      sendWhatsAppMessages();
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setRecipients([]);
    setCurrentContact('');
    setMessage('');
    setSubject('');
    setAttachments([]);
    setStatus(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          {/* Branded Header */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-4xl">⚡</div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">ACUTE</h1>
                  <p className="text-purple-100 text-sm">Bulk Messaging Platform</p>
                </div>
              </div>
              <Settings className="w-6 h-6 opacity-80" />
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="bg-gray-50 p-4 border-b border-gray-200">
            <div className="flex gap-2">
              <button
                onClick={() => switchMode('email')}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
                  mode === 'email'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
                }`}
              >
                <Mail className="w-5 h-5" />
                Email Mode
              </button>
              <button
                onClick={() => switchMode('whatsapp')}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
                  mode === 'whatsapp'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
                }`}
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp Mode
              </button>
            </div>
          </div>

          <div className="p-4 md:p-8">
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  {mode === 'email' ? (
                    <>
                      <strong>Email Mode:</strong> Recipients added to BCC for privacy. 
                      Messages sent with professional Acute branding.
                    </>
                  ) : (
                    <>
                      <strong>WhatsApp Mode:</strong> Opens individual WhatsApp chats with pre-filled message. 
                      You'll need to click send for each recipient.
                    </>
                  )}
                </div>
              </div>
            </div>

            {status && (
              <div className={`mb-6 p-4 rounded-lg border ${
                status.type === 'error' 
                  ? 'bg-red-50 border-red-200 text-red-800' 
                  : 'bg-green-50 border-green-200 text-green-800'
              }`}>
                <div className="flex gap-2">
                  {status.type === 'error' ? (
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  ) : (
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  )}
                  <span className="text-sm">{status.text}</span>
                </div>
              </div>
            )}

            <div className="space-y-6">
              {/* Import from Excel */}
              <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Users className="w-4 h-4 inline mr-1" />
                  Import {mode === 'email' ? 'Emails' : 'Phone Numbers'} from Excel
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="excel-upload"
                />
                <label
                  htmlFor="excel-upload"
                  className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                >
                  <Upload className="w-4 h-4" />
                  Upload Excel File
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  {mode === 'email' 
                    ? 'Upload Excel with email addresses'
                    : 'Upload Excel with phone numbers (include country code, e.g., +1234567890)'
                  }
                </p>
              </div>

              {/* Manual Contact Entry */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Add {mode === 'email' ? 'Email' : 'Phone Number'} Manually
                </label>
                <div className="flex gap-2">
                  <input
                    type={mode === 'email' ? 'email' : 'tel'}
                    value={currentContact}
                    onChange={(e) => setCurrentContact(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={mode === 'email' ? 'Enter email address' : 'Enter phone number (+1234567890)'}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm"
                  />
                  <button
                    onClick={addContact}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>
              </div>

              {/* Recipients List */}
              {recipients.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Recipients ({recipients.length})
                  </label>
                  <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-40 overflow-y-auto">
                    {recipients.map((contact, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-full text-sm"
                      >
                        <span className="text-gray-700">{contact}</span>
                        <button
                          onClick={() => removeContact(contact)}
                          className="text-gray-400 hover:text-red-500 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Attachments (Email only) */}
              {mode === 'email' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Attachments
                  </label>
                  <input
                    type="file"
                    multiple
                    onChange={handleAttachments}
                    className="hidden"
                    id="file-attachments"
                  />
                  <label
                    htmlFor="file-attachments"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm"
                  >
                    <Paperclip className="w-4 h-4" />
                    Add Attachments
                  </label>
                  {attachments.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {attachments.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-700">{file.name}</span>
                            <span className="text-xs text-gray-500">({file.size} KB)</span>
                          </div>
                          <button
                            onClick={() => removeAttachment(index)}
                            className="text-gray-400 hover:text-red-500 transition"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Subject (Email only) */}
              {mode === 'email' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter email subject"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm"
                  />
                </div>
              )}

              {/* Delay Setting (WhatsApp only) */}
              {mode === 'whatsapp' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Delay Between Messages (seconds)
                  </label>
                  <input
                    type="number"
                    value={whatsappDelay}
                    onChange={(e) => setWhatsappDelay(Math.max(1, parseInt(e.target.value) || 1))}
                    min="1"
                    max="60"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended: 3-5 seconds to avoid being flagged as spam
                  </p>
                </div>
              )}

              {/* Message */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message here..."
                  rows="8"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-sm"
                />
                {mode === 'email' && (
                  <p className="text-xs text-gray-500 mt-2">
                    Your message will be wrapped in a professional Acute branded template
                  </p>
                )}
              </div>

              {/* Send Button */}
              <button
                onClick={handleSend}
                className={`w-full px-6 py-3 font-semibold rounded-lg transition flex items-center justify-center gap-2 text-lg shadow-lg ${
                  mode === 'email'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white'
                    : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                }`}
              >
                <Send className="w-5 h-5" />
                {mode === 'email' ? 'Prepare Branded Email' : 'Send WhatsApp Messages'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}