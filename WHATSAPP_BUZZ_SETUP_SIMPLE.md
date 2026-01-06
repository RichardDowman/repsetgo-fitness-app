# 🔔 WhatsApp Buzz Notifications - SIMPLE SETUP

## What This Does
When someone submits feedback in your app, you'll get an **instant WhatsApp message on your phone** with all the details.

---

## 📱 SUPER SIMPLE SETUP (5 Minutes)

### **Option 1: Make.com (Recommended - FREE)**

#### Step 1: Create Free Account
1. Go to: **https://www.make.com**
2. Click "Sign up for free"
3. Use your email (no credit card needed)

#### Step 2: Create Your "Scenario" (automation)
1. After logging in, click **"Create a new scenario"**
2. Click the **big + button** in the middle

#### Step 3: Add Webhook (Receives Feedback)
1. In the search box, type: **"Webhooks"**
2. Click **"Webhooks"**
3. Click **"Custom webhook"**
4. Click **"Create a webhook"**
5. Give it a name: **"RepSetGo Feedback"**
6. Click **Save**
7. **COPY THE LONG URL** (it looks like: `https://hook.eu2.make.com/abc123xyz...`)
   - 📋 **SAVE THIS URL - YOU'LL NEED IT IN STEP 5!**

#### Step 4: Add WhatsApp (Sends You Messages)
1. Click the **+ button** AFTER the webhook circle
2. In search, type: **"WhatsApp"**
3. Choose one:
   - **"WhatsApp Business Cloud"** (official, requires Facebook Business account)
   - **"Twilio"** (easier, but costs ~$0.005 per message)
   - **"CallMeBot"** (100% free, but basic)

**For CallMeBot (easiest):**
1. Send this message to **+34 644 24 34 08** on WhatsApp:  
   `I allow callmebot to send me messages`
2. You'll get a reply with an **API KEY** - copy it
3. In Make.com, map the fields:
   - **Phone**: Your phone number (e.g., `447123456789`)
   - **Message**: Click and select `message` from the webhook data
   - **API Key**: Paste the key you got from CallMeBot

**For Twilio (more reliable):**
1. Sign up at **https://www.twilio.com**
2. Get your **Account SID** and **Auth Token**
3. Connect in Make.com
4. Map:
   - **To**: Your WhatsApp number (format: `whatsapp:+447123456789`)
   - **From**: Twilio sandbox number (they give you this)
   - **Message**: Click and select `message` from webhook

#### Step 5: Give Me Your Webhook URL

**EASY WAY:** Just paste the webhook URL here, and I'll add it to your app for you!

**Manual Way (if you prefer):**
1. Tell your developer (or if you know how, SSH into your server)
2. Open this file: `/home/ubuntu/repsetgo_app/nodejs_space/.env`
3. Add these two lines at the bottom:
   ```
   WHATSAPP_WEBHOOK_URL=https://hook.eu2.make.com/YOUR_WEBHOOK_URL_HERE
   WHATSAPP_NUMBER=447123456789
   ```
4. Replace:
   - `YOUR_WEBHOOK_URL_HERE` with the URL from Step 3
   - `447123456789` with YOUR phone number (country code + number, no + or spaces)

#### Step 6: Restart Backend
**If you did Manual Way:**
```bash
cd /home/ubuntu/repsetgo_app/nodejs_space
yarn start:dev
```

**If you gave me the webhook:** I'll handle this!

#### Step 7: Test It!
1. Open your app
2. Go to Feedback section
3. Submit test feedback
4. **Check your WhatsApp!** 🎉

---

## 📱 What You'll Receive

Every feedback will look like this:

```
*RepSetGo Feedback*

*From:* John Doe
*Email:* john@example.com
*Type:* Bug Report
*Rating:* 4/5 ★
*Date:* 06/01/2026

*Message:*
The workout save button doesn't work...

_Feedback ID: abc-123_
```

---

## 🆘 Troubleshooting

### "Not getting messages?"
1. Check Make.com scenario is **turned ON** (toggle in top right)
2. Check your phone number is correct (country code + number, no spaces)
3. Check webhook URL has no spaces or typos
4. Try submitting feedback again

### "Make.com says 'Invalid request'?"
- Make sure you clicked **"Determine data structure"** in Make.com after adding the webhook
- Or just submit a test feedback first, then continue setting up

---

## 💰 Costs

| Service | Free Tier | Cost After Free |
|---------|-----------|------------------|
| Make.com | 1,000 operations/month | $9/month for 10,000 |
| CallMeBot | Unlimited (with ads) | Free forever |
| Twilio | $0 (but need to top up $20 credit) | ~$0.005 per message |

**Recommendation:** Start with CallMeBot (free), upgrade to Twilio if you get lots of feedback.

---

## 🎯 Summary

1. Create Make.com account (free)
2. Add webhook → Copy URL
3. Add WhatsApp (CallMeBot or Twilio)
4. Give me the webhook URL, and I'll set it up!
5. Test by sending feedback
6. You're done! 🎉

**Questions?** Just ask!
