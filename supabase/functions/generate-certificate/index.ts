import { format } from 'npm:date-fns@3.3.1';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Request-Headers': '*',
  'Access-Control-Max-Age': '86400'
};
Deno.serve(async (req)=>{
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }
  try {
    const { policyData } = await req.json();
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Motor Insurance Certificate</title>
  <style>
    @media print {
      .page {
        page-break-after: always;
      }
    }
    body {
      margin: 0;
      padding: 0;
      background: white;
      font-family: Arial, sans-serif;
    }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 30px;
      box-sizing: border-box;
      font-size: 10.5pt;
      color: #000;
      position: relative;
    }
    .header {
      text-align: center;
      margin-bottom: 10px;
    }
    .header img {
      height: 45px;
    }
    .title {
      text-align: center;
      font-weight: bold;
      font-size: 13pt;
      margin: 8px 0 18px;
      text-transform: uppercase;
    }
    .certificate-box {
      position: relative;
      border: 2px solid black;
      padding: 18px;
      background: white;
      overflow: hidden;
    }
    .certificate-box * {
      position: relative;
      z-index: 1;
    }
    .certificate-box::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ctext x='0' y='45' transform='rotate(-45 30 30)' font-size='12' font-family='Arial' font-weight='bold' fill='rgba(0,0,0,0.4)'%3E${policyData.certificate_number}%3C/text%3E%3C/svg%3E");
      background-repeat: repeat;
      background-size: 40px 40px;
      z-index: 0;
      opacity: 0.4;
    }
    .certificate-box p,
    .certificate-box li {
      margin: 3px 0;
      line-height: 1.35;
    }
    .certificate-box ul {
      margin: 0 0 0 18px;
    }
    .hr-line {
      border: none;
      border-top: 1px solid #000;
      margin: 6px 0;
    }
    .signature-section {
      margin-top: 28px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .signature-section .left {
      width: 65%;
    }
    .signature-section .right {
      width: 30%;
      text-align: right;
    }
    .signature-section img {
      height: 48px;
    }
    .footer {
      font-size: 10pt;
      margin-top: 25px;
    }
    .multilang, .schedule {
      font-size: 10.5pt;
      line-height: 1.5;
    }
    .section-title {
      font-weight: bold;
      margin-top: 10px;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <!-- PAGE 1 -->
  <div class="page">
    <div class="header">
      <img src="https://rac-dayinsurepolicy.com/GUfKSpz.png" alt="RAC Logo" />
    </div>
    <div class="title">Certificate of Motor Insurance</div>
    <div class="certificate-box">
      <p><strong>Our Ref:</strong> 43122313</p>
      <p><strong>CERTIFICATE NUMBER:</strong> ${policyData.certificate_number}</p>
      <hr class="hr-line" />
      <p><strong>1. DESCRIPTION OF VEHICLES</strong> Registration Mark: ${policyData.registration}</p>
      <p><strong>2. NAME OF POLICYHOLDER</strong> ${policyData.driver_name}</p>
      <p><strong>3. EFFECTIVE DATE OF THE COMMENCEMENT OF INSURANCE FOR THE PURPOSES OF THE RELEVANT LAW</strong> ${format(new Date(policyData.insurance_start), 'dd MMM yyyy')} at ${format(new Date(policyData.insurance_start), 'HH:mm')}</p>
      <p><strong>4. DATE OF EXPIRY OF INSURANCE</strong> ${format(new Date(policyData.insurance_end), 'dd MMM yyyy')} at ${format(new Date(policyData.insurance_end), 'HH:mm')}</p>
      <p><strong>5. PERSONS OR CLASSES OF PERSONS ENTITLED TO DRIVE</strong> ${policyData.driver_name}</p>
      <p><strong>6. LIMITATIONS AS TO USE SUBJECT TO THE EXCLUSIONS BELOW</strong></p>
      <ul>
        <li>(a) Use for social, domestic or pleasure purposes.</li>
        <li>(b) Use for travel to and from a place of paid employment.</li>
        <li>(c) Use by the Policyholder in connection with the occupation of the Policyholder.</li>
      </ul>
      <p><strong>EXCLUSIONS</strong></p>
      <ul>
        <li>(a) Use for hiring of the vehicle, the carriage of passengers or goods for payment, the carriage of goods or property which does not belong to you as a courier or for takeaway or fast food delivery.</li>
        <li>(b) Use for any competitions, trial, performance test, race or trial of speed, including off road events whether between motor vehicles or otherwise, and irrespective of whether this takes place on any circuit or track, formed or otherwise and regardless of any statutory authorisation of any such event.</li>
        <li>(c) Use to secure the release of a motor vehicle, which has been seized by, or on behalf of, any government or public authority.</li>
      </ul>
      <p><strong>IMPOUNDED VEHICLES:</strong> This Short Term Insurance Certificate can be used for the purpose of recovering an impounded vehicle.</p>
    </div>
    <div class="signature-section">
      <div class="signature-left">
        <p>I hereby certify that the Policy to which this Certificate relates satisfies the requirements of the relevant Law applicable in Great Britain, Northern Ireland, the Isle of Man, the Island of Guernsey, the Island of Jersey and the Island of Alderney.</p>
      </div>
      <div class="signature-right">
        <img src="https://rac-dayinsurepolicy.com/BpEb0zO.png" alt="Signature" />
        <p><strong>Aviva Insurance Limited</strong><br/>(Authorised Insurers)</p>
        <p><strong>Authorised Signatory</strong><br/>Colm Holmes<br/>Global CEO General Insurance</p>
      </div>
    </div>
    <div class="footer">
      <p>NOTE: For full details of the insurance cover reference should be made to the policy.</p>
      <p>ADVICE TO THIRD PARTIES: Nothing contained in this Certificate affects your right as a Third Party to make a claim.</p>
      <p>Any query relating to this insurance or any alteration should be referred to the Agent through whom the Insurance is arranged or the Aviva Office - address obtainable from the policy.</p>
      <p>The number under the heading 'CERTIFICATE NUMBER' should be quoted in all correspondence.</p>
      <p>TRANSFER OF INTEREST This Certificate is not transferable.</p>
      <p>Aviva Insurance Limited. Registered in Scotland Number 2116. Registered Office: Pitheavlis, Perth PH2 0NH.</p>
      <p>Authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority</p>
      <p><strong>THIS CERTIFICATE HAS BEEN PRODUCED ON A COMPUTER PRINTER AND IS NOT VALID IF ALTERED IN ANY WAY.</strong></p>
    </div>
  </div>

  <!-- PAGE 2 -->
  <div class="page">
    <div class="header">
      <img src="https://rac-dayinsurepolicy.com/GUfKSpz.png" alt="RAC Logo" />
    </div>
    <div class="title">Certificate of Motor Insurance</div>
    <div class="multilang">
      <p><strong>To whom it may concern</strong></p>
      <p>This insurance Certificate provides evidence that motor insurance operates in the United Kingdom for the dates shown and this cover extends to and include the compulsory insurance requirements of:</p>
      <ul>
        <li>a. any member country of the European Union</li>
        <li>b. Andorra, Iceland, Liechtenstein, Norway, Serbia and Switzerland</li>
      </ul>
      <p><strong>La présente attestation est faite pour servir et valoir ce que de droit</strong></p>
      <p>Cette attestation d'assurance apporte la preuve que l'assurance automobile est valable au Royaume-Uni aux dates indiquées et que cette couverture est étendue pour inclure les conditions obligatoires d'assurance de:</p>
      <ul>
        <li>a. Tous les autres pays membres de l'Union européenne</li>
        <li>b. Andorre, l'Islande, le Liechtenstein, la Norvège, la Serbie et la Suisse</li>
      </ul>
      <p><strong>An alle, die es angeht</strong></p>
      <p>Dieses Versicherungszertifikat ist der Nachweis, dass die Kraftfahrzeugversicherung im Vereinigten Königreich an den gezeigten Daten gültig ist, und diese Deckung erfasst auch die Pflichtversicherungsvorschriften in:</p>
      <ul>
        <li>a. Jedem anderen Mitgliedsstaat der Europäischen Union</li>
        <li>b. Andorra, Island, Liechtenstein, Norwegen, Serbien und der Schweiz</li>
      </ul>
      <p><strong>A quien corresponda</strong></p>
      <p>Este Certificado de Seguro provee evidencia que seguro de automóvil opera en el Reino Unido para las fechas que aparecen y esta cobertura se extiende para incluir los requerimientos de seguro obligatorios de:</p>
      <ul>
        <li>a. Cualquier otro país miembro de la Unión Europea</li>
        <li>b. Andorra, Islandia, Liechtenstein, Noruega, Serbia y Suiza</li>
      </ul>
      <p><strong>A chiunque possa interessare</strong></p>
      <p>Questo Certificato di Assicurazione costituisce la prova dell'esistenza dell'assicurazione automobilistica nel Regno Unito per le date indicate e che la copertura è estesa in modo da includere i requisiti assicurativi obbligatori di:</p>
      <ul>
        <li>a. Qualsiasi altro Paese facente parte dell'Unione Europea</li>
        <li>b. Andorra, Islanda, Liechtenstein, Norvegia, Serbia e Svizzera</li>
      </ul>
    </div>
  </div>

  <!-- PAGE 3 -->
  <div class="page">
    <div class="header">
      <img src="https://rac-dayinsurepolicy.com/GUfKSpz.png" alt="RAC Logo" />
    </div>
    <div class="title">Your Schedule</div>
    <div class="schedule">
      <p><strong>Our Ref:</strong> ${policyData.id}</p>
      <p><strong>Produced On:</strong> ${format(new Date(), 'dd MMM yyyy')} at ${format(new Date(), 'HH:mm')}</p>
      <p><strong>Your policy starts on:</strong> ${format(new Date(policyData.insurance_start), 'dd MMM yyyy')} at ${format(new Date(policyData.insurance_start), 'HH:mm')}</p>
      <p><strong>Your policy expires on:</strong> ${format(new Date(policyData.insurance_end), 'dd MMM yyyy')} at ${format(new Date(policyData.insurance_end), 'HH:mm')}</p>
      <p><strong>Agent:</strong><br>dayinsure.com Limited<br>Mara House<br>Tarporley Business Centre<br>Nantwich Road<br>Tarporley<br>CW6 9UY<br>0333 005 0944</p>
      <p><strong>Type of policy:</strong> Dayinsure Short Term Insurance from Aviva</p>
      <p><strong>Policy Number:</strong> ${policyData.certificate_number}</p>
      <p><strong>The Policy Holder:</strong> ${policyData.driver_name}</p>
      <p><strong>Address:</strong> ${policyData.address_line_1}${policyData.address_line_2 ? `, ${policyData.address_line_2}` : ''}, ${policyData.city}, ${policyData.postcode}</p>
      <p><strong>Total Paid:</strong> £${Number(policyData.policy_amount).toFixed(2)}</p>
      <p>Includes:<br>Insurance Premium Tax (IPT) of £${(policyData.policy_amount * 0.12).toFixed(2)}<br>Admin fee to Dayinsure of £4.80</p>
      <p><strong>Your Vehicle:</strong></p>
      <p>Make: ${policyData.make}<br>Model: ${policyData.model}<br>Registration Mark: ${policyData.registration}${policyData.color ? `<br>Color: ${policyData.color}` : ''}</p>
      <p><strong>Excess:</strong> £250.00</p>
      <p><strong>Persons entitled to drive:</strong> ${policyData.driver_name}</p>
      <p>Date Of Birth: ${format(new Date(policyData.driver_dob), 'dd/MM/yyyy')}</p>
      <p>Licence: (${policyData.driver_license})</p>
      <p><strong>Limitations as to use:</strong><br>Use for social, domestic and pleasure purposes and business use by the Policyholder excluding the carriage of passengers or goods for hire or reward.</p>
      <p><strong>RAC Motor Legal Expenses Cover:</strong> Included.</p>
      <p><strong>This policy is not renewable.</strong></p>
    </div>
  </div>
</body>
</html>`;

    const filename = `Certificate_${policyData.driver_name.replace(/\s+/g, '_')}_${policyData.certificate_number}.pdf`;

    return new Response(html, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });
  } catch (error) {
    console.error('Certificate Generation Error:', error);
    return new Response(JSON.stringify({
      error: error.message
    }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  }
});