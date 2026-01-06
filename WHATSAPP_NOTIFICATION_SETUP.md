# WhatsApp Notification Setup for Feedback

## Overview
When users submit feedback through the RepSetGo app, you can receive instant WhatsApp notifications on your phone.

## Setup Options

### Option 1: Make.com (Recommended - Free Plan Available)

1. **Create a Make.com Account**
   - Go to [make.com](https://www.make.com)
   - Sign up for a free account

2. **Create a New Scenario**
   - Click "Create a new scenario"
   - Add a "Webhook" module as the trigger
   - Click "Create a webhook" and copy the webhook URL

3. **Add WhatsApp Module**
   - Search for "WhatsApp" and add the "Send a Message" module
   - Connect your WhatsApp Business account (you'll need WhatsApp Business API)
   - Map the fields:
     - **To**: `{{phone}}`
     - **Message**: `{{message}}`

4. **Configure Environment Variables**
   Add these to your `.env` file:
   ```
   WHATSAPP_WEBHOOK_URL=https://hook.make.com/your-webhook-id
   WHATSAPP_NUMBER=447123456789  # Your WhatsApp number (with country code, no +)
   ```

### Option 2: Twilio WhatsApp (Paid Service)

1. **Create Twilio Account**
   - Go to [twilio.com](https://www.twilio.com)
   - Sign up and get your Account SID and Auth Token
   - Enable WhatsApp messaging

2. **Create Webhook Endpoint**
   You'll need to create a simple webhook that receives feedback data and sends it via Twilio.
   
   Example (Node.js):
   ```javascript
   const express = require('express');
   const twilio = require('twilio');
   
   const app = express();
   const client = twilio(ACCOUNT_SID, AUTH_TOKEN);
   
   app.post('/whatsapp-feedback', async (req, res) => {
     const { phone, message } = req.body;
     
     await client.messages.create({
       from: 'whatsapp:+14155238886', // Twilio sandbox number
       to: `whatsapp:+${phone}`,
       body: message
     });
     
     res.json({ success: true });
   });
   
   app.listen(3001);
   ```

3. **Configure Environment Variables**
   ```
   WHATSAPP_WEBHOOK_URL=https://your-webhook-server.com/whatsapp-feedback
   WHATSAPP_NUMBER=447123456789
   ```

### Option 3: Zapier (Easy Setup)

1. **Create Zapier Account**
   - Go to [zapier.com](https://zapier.com)
   - Create a new Zap

2. **Configure Trigger**
   - Choose "Webhooks by Zapier"
   - Select "Catch Hook"
   - Copy the webhook URL

3. **Configure Action**
   - Search for WhatsApp integrations
   - Options include:
     - Twilio (send WhatsApp message)
     - WhatsApp Business API
     - ClickSend

4. **Configure Environment Variables**
   ```
   WHATSAPP_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/your-hook-id
   WHATSAPP_NUMBER=447123456789
   ```

### Option 4: CallMeBot (Simplest - Free)

1. **Set up CallMeBot**
   - Send "I allow callmebot to send me messages" to WhatsApp number: **+34 644 24 34 08**
   - You'll receive an API key

2. **Create Simple Webhook**
   Create a serverless function (Vercel, Netlify, etc.):
   ```javascript
   export default async function handler(req, res) {
     const { message, phone } = req.body;
     const apiKey = process.env.CALLMEBOT_API_KEY;
     
     const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(message)}&apikey=${apiKey}`;
     
     await fetch(url);
     
     res.json({ success: true });
   }
   ```

3. **Configure Environment Variables**
   ```
   WHATSAPP_WEBHOOK_URL=https://your-function.vercel.app/api/whatsapp
   WHATSAPP_NUMBER=447123456789
   ```

## Testing

1. Set the environment variables in your `.env` file
2. Restart the backend server
3. Submit test feedback through the app
4. Check your WhatsApp for the notification

## Troubleshooting

### Not Receiving Notifications?

1. **Check Logs**
   ```bash
   # Development
   cd nodejs_space && yarn start:dev
   
   # Look for:
   # "WhatsApp notification sent for feedback {id}"
   ```

2. **Verify Environment Variables**
   ```bash
   cd nodejs_space
   cat .env | grep WHATSAPP
   ```

3. **Test Webhook Manually**
   ```bash
   curl -X POST https://your-webhook-url \
     -H "Content-Type: application/json" \
     -d '{
       "phone": "447123456789",
       "message": "Test notification from RepSetGo",
       "feedbackId": "test-123"
     }'
   ```

## Required Environment Variables

```bash
# WhatsApp Notifications
WHATSAPP_WEBHOOK_URL=https://your-webhook-service.com/endpoint
WHATSAPP_NUMBER=447123456789  # Your phone number (country code + number, no spaces/symbols)
```

## Message Format

You'll receive messages like:

```
*RepSetGo Feedback*

*From:* John Doe
*Email:* john@example.com
*Type:* Bug Report
*Rating:* 4/5 ★
*Date:* 06/01/2026

*Message:*
The app crashes when I try to save a workout...

_Feedback ID: abc-123-def_
```
