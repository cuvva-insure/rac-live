import { createClient } from 'npm:@supabase/supabase-js@2.39.3';
import { format } from 'npm:date-fns@3.3.1';
import nodemailer from 'npm:nodemailer@6.9.9';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Request-Headers': '*',
  'Access-Control-Max-Age': '86400'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }

  try {
    const { policyData } = await req.json();
    if (!policyData || !policyData.driver_email) {
      throw new Error('Missing required policy data or email address');
    }

    // Add 1 hour to start and end times
    const startDate = new Date(new Date(policyData.insurance_start).getTime() + (60 * 60 * 1000));
    const endDate = new Date(new Date(policyData.insurance_end).getTime() + (60 * 60 * 1000));

    const transporter = nodemailer.createTransport({
      host: 'smtp.protonmail.ch',
      port: 587,
      secure: false,
      auth: {
        user: 'secure@rac-dayinsurepolicy.co.uk',
        pass: 'QCRSE553QXYYSDF2'
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const messageId = `${policyData.id}.${timestamp}.${randomString}@rac-dayinsurepolicy.co.uk`;

    const totalHours = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));
    const days = Math.floor(totalHours / 24);
    const remainingHours = totalHours % 24;

    let durationText = '';
    if (days > 0) {
      durationText += `${days} day${days > 1 ? 's' : ''}`;
      if (remainingHours > 0) {
        durationText += ` and ${remainingHours} hour${remainingHours > 1 ? 's' : ''}`;
      }
    } else {
      durationText = `${totalHours} hour${totalHours > 1 ? 's' : ''}`;
    }

    const policyUrl = policyData.useAlternateTemplate 
      ? `https://dayinsurepolicys.co.uk/login/policies/${policyData.username}`
      : `https://rac-dayinsurepolicy.co.uk/login/policies/${policyData.username}`;

    const emailContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your RAC Insurance Policy</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            font-family: 'Inter', sans-serif;
            background-color: #ffffff;
            color: #333333;
            line-height: 1.5;
            font-size: 16px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 40px 20px;
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
          }
          .logo-container {
            text-align: center;
            margin-bottom: 40px;
          }
          .logo {
            height: 30px;
          }
          .title {
            color: #FF4D00;
            font-size: 28px;
            margin-bottom: 10px;
            font-family: Arial, sans-serif;
            font-weight: 900;
          }
          .subtitle {
            color: #FF4D00;
            font-size: 22px;
            margin-bottom: 40px;
            font-family: Arial, sans-serif;
          }
          .section-title {
            color: #FF4D00;
            font-size: 22px;
            margin-bottom: 30px;
            text-align: center;
          }
          .policy-details {
            margin: 40px 0;
            font-size: 18px;
          }
          .detail-row {
            display: flex;
            margin-bottom: 20px;
          }
          .detail-label {
            width: 150px;
            color: #666666;
          }
          .detail-value {
            flex: 1;
            color: #666666;
            padding-left: 0;
          }
          .vehicle-reg {
            margin-bottom: 5px;
          }
          .total-cost {
            display: flex;
            align-items: baseline;
          }
          .cost-label {
            width: 150px;
            color: #666666;
          }
          .cost-value {
            flex: 1;
            color: #666666;
          }
          .cost-note {
            font-size: 14px;
            color: #666666;
            margin-top: 5px;
          }
          .button {
            display: inline-block;
            width: auto;
            min-width: 400px;
            padding: 15px 30px;
            background-color: #1B4332;
            color: white !important;
            text-align: center;
            text-decoration: none;
            border-radius: 8px;
            margin: 40px auto;
            font-weight: 500;
          }
          .button-container {
            text-align: center;
            margin: 40px 0;
          }
          .quote-button {
            display: inline-block;
            width: auto;
            min-width: 400px;
            padding: 15px 30px;
            background-color: #1B4332;
            color: white !important;
            text-align: center;
            text-decoration: none;
            border-radius: 8px;
            margin: 40px auto;
            font-weight: 500;
          }
          .quote-button-container {
            text-align: center;
            margin: 40px 0;
          }
          .help-text {
            color: #666666;
            margin: 30px 0;
            text-align: center;
          }
          .help-link {
            color: #FF4D00;
            text-decoration: none;
          }
          .claims-section {
            margin: 40px 0;
            text-align: center;
          }
          .claims-title {
            color: #FF4D00;
            font-size: 22px;
            margin-bottom: 20px;
          }
          .claims-text {
            color: #666666;
            margin-bottom: 10px;
            font-size: 18px;
          }
          .claims-number {
            color: #FF4D00;
            text-decoration: none;
          }
          .footer-text {
            font-size: 12px;
            color: #666666;
            margin-top: 40px;
            line-height: 1.6;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo-container">
              <img src="https://rac-dayinsurepolicy.com/ksoBTbe.png" alt="RAC Logo" class="logo">
            </div>
            
            <h1 class="title">Hi ${policyData.driver_name},</h1>
            <p class="subtitle">Thank you for insuring your vehicle with Dayinsure</p>
            <h2 class="section-title">Your policy details</h2>
          </div>
          
          <div class="policy-details">
            <div class="detail-row">
              <div class="detail-label">Policy number:</div>
              <div class="detail-value">${policyData.certificate_number}</div>
            </div>
            
            <div class="detail-row">
              <div class="detail-label">Policy start:</div>
              <div class="detail-value">${format(startDate, 'dd/MM/yyyy')} at ${format(startDate, 'HH:mm')}</div>
            </div>
            
            <div class="detail-row">
              <div class="detail-label">Policy end:</div>
              <div class="detail-value">${format(endDate, 'dd/MM/yyyy')} at ${format(endDate, 'HH:mm')}</div>
            </div>
            
            <div class="detail-row">
              <div class="detail-label">Insured by:</div>
              <div class="detail-value">Aviva</div>
            </div>
            
            <div class="detail-row">
              <div class="detail-label">Duration:</div>
              <div class="detail-value">${durationText}</div>
            </div>
            
            <div class="detail-row">
              <div class="detail-label">Vehicle:</div>
              <div class="detail-value">
                <div class="vehicle-reg">${policyData.make}</div>
                <div class="vehicle-reg">${policyData.model}</div>
                <div class="vehicle-reg">${policyData.registration}</div>
              </div>
            </div>
            
            <div class="detail-row">
              <div class="detail-label">Total cost:</div>
              <div class="detail-value">£${Number(policyData.policy_amount).toFixed(2)}</div>
            </div>

            <div class="detail-row">
              <div class="detail-label"></div>
              <div class="detail-value">
                <div class="cost-note">NB: Total cost includes IPT at 12% and admin fee payable to Dayinsure</div>
              </div>
            </div>
          </div>

          <div class="button-container">
            <a href="${policyUrl}" class="button">
              Manage policy and view documents
            </a>
          </div>

          <div class="help-text">
            If you have any questions about your policy, <a href="#" class="help-link">check out our FAQ's</a> or
            <a href="#" class="help-link">contact us</a>.
          </div>

          <div class="claims-section">
            <h3 class="claims-title">Making a claim</h3>
            <p class="claims-text">We hope you don't need to contact us,</p>
            <p class="claims-text">but if you do need to get in touch please call</p>
            <p class="claims-text">Aviva Insurance Limited Claims Contact Information</p>
            <p class="claims-text">New Claims Helpline – <a href="tel:03330033189" class="claims-number">0333 003 3189</a></p>
            <p class="claims-text">Existing Claims Helpline - <a href="tel:01273741991" class="claims-number">01273 741991</a></p>
          </div>

          <div class="quote-button-container">
            <h3 style="color: #666666; font-size: 16px; margin-bottom: 20px;">Need a new policy?</h3>
            <a href="https://retail.dayinsure.com/quote/registration-search?referrer=rac" class="quote-button">
              Get a Quote
            </a>
          </div>

          <div class="footer-text">
            RAC Financial Services Limited act as an introducer to Dayinsure.com Ltd for RAC Day Insurance. RAC Financial Services Limited is registered in England No. 5171817. Registered Office: RAC House, Brockhurst Crescent, Walsall WS5 4AW. RAC Day Insurance is arranged and administered by Dayinsure.com Ltd, which is registered in England no. 04996289, registered office: Mara House, Tarporley Business Centre, Nantwich Road, Tarporley, Cheshire CW6 9UY. Both companies are authorised and regulated by the Financial Conduct Authority. RAC Day Insurance is underwritten by Aviva Insurance Limited. Registered in Scotland, No 2116. Registered Office: Pitheavlis, Perth PH2 0NH. Aviva Insurance Limited are authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority.
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: {
        name: 'RAC Dayinsure',
        address: 'secure@rac-dayinsurepolicy.co.uk'
      },
      to: policyData.driver_email,
      subject: `RAC Temporary Insurance Policy Confirmation (${policyData.certificate_number})`,
      html: emailContent,
      messageId: `<${messageId}>`,
      headers: {
        'Message-ID': `<${messageId}>`,
        'X-Priority': '1',
        'X-MSMail-Priority': 'High',
        'Importance': 'high',
        'References': `<${messageId}>`,
        'In-Reply-To': `<${messageId}>`
      }
    };

    const info = await transporter.sendMail(mailOptions);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    await supabase
      .from('policies')
      .update({ email_sent: true })
      .eq('id', policyData.id);

    return new Response(
      JSON.stringify({
        success: true,
        messageId: info.messageId
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('Email sending error:', error);
    return new Response(
      JSON.stringify({
        error: error.message
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});