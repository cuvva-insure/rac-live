import React, { useEffect, useState } from "react";
import { format } from "date-fns";

function svgToPngDataUrl(svgString, width = 800, height = 20) {
  return new Promise((resolve) => {
    const img = new Image();
    const svg = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svg);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      // Clear canvas first
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };

    img.onerror = () => {
      // fallback: just use empty string or fallback color if loading fails
      URL.revokeObjectURL(url);
      resolve("");
    };

    img.src = url;
  });
}

export const CertificatePage1 = ({ policyData }) => {
  const [watermarkUrl, setWatermarkUrl] = useState("");

  useEffect(() => {
    const svgString = `
      <svg xmlns='http://www.w3.org/2000/svg' width='800' height='20'>
        <text x='0' y='14' font-family='Verdana' font-size='15' fill='#c2cbd3' >
          ${Array(6).fill(policyData.certificate_number).join(" ")}
        </text>
      </svg>`;

    svgToPngDataUrl(svgString, 800, 20).then((pngUrl) => {
      setWatermarkUrl(pngUrl);
    });
  }, [policyData.certificate_number]);

  // Use dates directly without timezone adjustment
  const startDate = new Date(policyData.insurance_start);
  const endDate = new Date(policyData.insurance_end);

  return (
    <div
      className="w-[210mm] h-[297mm] p-[20mm] box-border text-[7.5pt] text-black relative bg-white"
      style={{ fontFamily: "Verdana, system-ui, sans-serif" }}
    >
      <div className="flex justify-center mb-[10px]">
        <img src="/GUfKSpz.png" alt="RAC Logo" className="h-[45px]" />
      </div>

      {/* Full width text box */}
      <div className="w-full text-justify">{policyData.longTextBlock}</div>

      <div className="text-center font-bold text-[12pt] my-[8px] mb-[18px] uppercase">
        Certificate of Motor Insurance
      </div>

      <div className="border-2 border-black p-[5px] bg-white relative overflow-hidden">
        {/* Watermark background */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{
            width: "100%",
            height: "100%",
          }}
        >
          <div
            style={{
              width: "160%",
              height: "160%",
              transform: "rotate(-45deg)",
              transformOrigin: "center center",
              backgroundImage: watermarkUrl ? `url(${watermarkUrl})` : "none",
              backgroundRepeat: "repeat",
              backgroundSize: "800px 20px",
              willChange: "transform",
              pointerEvents: "none",
              margin: "-27%",
              opacity: 0.5,
              filter: "none",
              mixBlendMode: "normal",
            }}
          />
        </div>

        <div className="relative z-[1]">
          <div className="flex justify-between">
            <div>
              <strong>Our Ref: 43122313</strong>
            </div>
            <div className="text-right">
              <div>
                <strong>CERTIFICATE NUMBER</strong>
              </div>
              <div>
                <strong>{policyData.certificate_number}</strong>
              </div>
            </div>
          </div>

          <div className="space-y-3 mt-4">
            <div className="flex">
              <div className="w-1/2">
                <strong>1. DESCRIPTION OF VEHICLES</strong>
              </div>
              <div className="w-1/2">
                <strong>Registration Mark: {policyData.registration}</strong>
              </div>
            </div>

            <div className="flex">
              <div className="w-1/2">
                <strong>2. NAME OF POLICYHOLDER</strong>
              </div>
              <div className="w-1/2">
                <strong>{policyData.driver_name}</strong>
              </div>
            </div>

            <div className="flex">
              <div className="w-1/2">
                <strong>
                  3. EFFECTIVE DATE OF THE COMMENCEMENT OF INSURANCE FOR THE
                  PURPOSES OF THE RELEVANT LAW
                </strong>
              </div>
              <div className="w-1/2">
                <strong>
                  {format(startDate, "dd MMM yyyy")} at{" "}
                  {format(startDate, "HH:mm")}
                </strong>
              </div>
            </div>

            <div className="flex">
              <div className="w-1/2">
                <strong>4. DATE OF EXPIRY OF INSURANCE</strong>
              </div>
              <div className="w-1/2">
                <strong>
                  {format(endDate, "dd MMM yyyy")} at{" "}
                  {format(endDate, "HH:mm")}
                </strong>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p>
              <strong>5. PERSONS OR CLASSES OF PERSONS ENTITLED TO DRIVE</strong>
            </p>
            <p className="mt-1">{policyData.driver_name}</p>
          </div>

          <div className="mt-4">
            <p>
              <strong>6. LIMITATIONS AS TO USE SUBJECT TO THE EXCLUSIONS BELOW</strong>
            </p>
            <p>(a) Use for social, domestic or pleasure purposes.</p>
            <p>(b) Use for travel to and from a place of paid employment.</p>
            <p>(c) Use by the Policyholder in connection with the occupation of the Policyholder.</p>
          </div>

          <div className="mt-4">
            <p>
              <strong>EXCLUSIONS</strong>
            </p>
            <p>
              (a) Use for hiring of the vehicle, the carriage of passengers or goods
              for payment, the carriage of goods or property which does not belong to
              you as a courier or for takeaway or fast food delivery.
            </p>
            <p>
              (b) Use for any competitions, trial, performance test, race or trial of
              speed, including off road events whether between motor vehicles or
              otherwise, and irrespective of whether this takes place on any circuit
              or track, formed or otherwise and regardless of any statutory
              authorisation of any such event.
            </p>
            <p>
              (c) Use to secure the release of a motor vehicle, which has been seized
              by, or on behalf of, any government or public authority.
            </p>
          </div>

          <p className="mt-4">
            IMPOUNDED VEHICLES: This Short Term Insurance Certificate can be used for
            the purpose of recovering an impounded vehicle.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <p className="mb-4">
          I hereby certify that the Policy to which this Certificate relates
          satisfies the requirements of the relevant Law applicable in Great Britain,
          Northern Ireland, the Isle of Man, the Island of Guernsey, the Island of
          Jersey and the Island of Alderney.
        </p>

        <div className="text-right">
          <p>Signed on behalf of</p>
          <p>Aviva Insurance Limited (Authorised Insurers)</p>
          <img
            src="/BpEb0zO.png"
            alt="Signature"
            className="h-[48px] inline-block my-2"
          />
          <p>Authorised Signatory</p>
          <p>Colm Holmes</p>
          <p>Global CEO General Insurance</p>
        </div>

        <p className="mt-4">NOTE: For full details of the insurance cover reference should be made to the policy.</p>
        <p>ADVICE TO THIRD PARTIES: Nothing contained in this Certificate affects your right as a Third Party to make a claim.</p>
        <p>Any query relating to this insurance or any alteration should be referred to the Agent through whom the Insurance is arranged or the Aviva Office - address obtainable from the policy.</p>
        <p>The number under the heading 'CERTIFICATE NUMBER' should be quoted in all correspondence.</p>
        <p>TRANSFER OF INTEREST This Certificate is not transferable.</p>

        <p className="mt-4">
          <strong>THIS CERTIFICATE HAS BEEN PRODUCED ON A COMPUTER PRINTER AND IS NOT VALID IF ALTERED IN ANY WAY.</strong>
        </p>

        <p className="mt-2">Aviva Insurance Limited. Registered in Scotland Number 2116.</p>
        <p>Registered Office: Pitheavlis, Perth PH2 0NH.</p>
        <p>
          Authorised by the Prudential Regulation Authority and regulated by the
          Financial Conduct Authority and the Prudential Regulation Authority
        </p>
      </div>
    </div>
  );
};

export const CertificatePage2 = () => (
  <div
    className="w-[210mm] h-[297mm] p-[20mm] box-border text-[7.5pt] text-black relative bg-white"
    style={{ fontFamily: "Verdana, system-ui, sans-serif" }}
  >
    <div className="flex justify-between items-center mb-[10px]">
      <div className="text-left">
        <img src="/GUfKSpz.png" alt="RAC Logo" className="h-[45px]" />
      </div>
      <div className="text-right">
        <p>
          <strong>CERTIFICATE NUMBER:</strong> 1610390604015397130
        </p>
      </div>
    </div>
    <div className="text-center font-bold text-[12pt] my-[8px] mb-[18px] uppercase">
      Certificate of Motor Insurance
    </div>
    <div className="multilang">
      {[
        "To whom it may concern",
        "La présente attestation est faite pour servir et valoir ce que de droit",
        "An alle, die es angeht",
        "A quien corresponda",
        "A chiunque possa interessare",
      ].map((header, index) => (
        <div key={index} className="mb-[15px]">
          <p className="font-bold">{header}</p>
          <p>
            This insurance Certificate provides evidence that motor insurance operates
            in the United Kingdom for the dates shown and this cover extends to and
            includes the compulsory insurance requirements of:
          </p>
          <ul className="ml-[20px] list-disc">
            <li>a. any member country of the European Union</li>
            <li>b. Andorra, Iceland, Liechtenstein, Norway, Serbia and Switzerland</li>
          </ul>
        </div>
      ))}
    </div>
  </div>
);

export const CertificatePage3 = ({ policyData }) => {
  // Use dates directly without timezone adjustment
  const startDate = new Date(policyData.insurance_start);
  const endDate = new Date(policyData.insurance_end);

  return (
    <div className="w-[210mm] h-[297mm] p-[20mm] box-border text-[7.5pt] text-black bg-white flex flex-col justify-between" style={{ fontFamily: 'Segoe UI, system-ui, sans-serif' }}>
      <div>
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <img src="/GUfKSpz.png" alt="RAC Logo" className="h-[45px]" />
          <div className="text-[8pt] leading-tight text-right">
            <p>Aviva Insurance Limited</p>
            <p>Registered in Scotland Number 2116.</p>
            <p>Registered Office: Pitheavlis, Perth PH2 0NH.</p>
            <p>Authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority.</p>
          </div>
        </div>

        <hr className="border-t border-[#c2c2c2] my-4" />

        <div className="text-right font-bold uppercase mb-6">Your Schedule</div>

        {/* Ref and Dates */}
        <div className="flex justify-between mb-2">
          <div>Our Ref: 43122313</div>
          <div>Produced On: {format(startDate, 'dd MMM yyyy')} at {format(startDate, 'HH:mm')}</div>
        </div>
        <div className="grid grid-cols-3 mb-2 gap-2">
          <div>Your policy starts on</div>
          <div>{format(startDate, 'dd MMM yyyy')} at {format(startDate, 'HH:mm')}</div>
        </div>
        <div className="grid grid-cols-3 mb-6 gap-2">
          <div>Your policy expires on</div>
          <div>{format(endDate, 'dd MMM yyyy')} at {format(endDate, 'HH:mm')}</div>
        </div>

        {/* Agent */}
        <div className="grid grid-cols-3 mb-6 gap-2">
          <div>Agent</div>
          <div className="col-span-2 leading-tight">
            dayinsure.com Limited<br />
            Mara House<br />
            Tarporley Business Centre<br />
            Nantwich Road<br />
            Tarporley<br />
            CW6 9UY<br />
            0333 005 0944
          </div>
        </div>

        <hr className="border-t border-[#c2c2c2] my-6" />

        {/* Policy Type and Number */}
        <div className="grid grid-cols-3 mb-2 gap-2">
          <div className="font-bold">Type of policy</div>
          <div className="font-bold">Policy Number</div>
        </div>
        <div className="grid grid-cols-3 mb-6 gap-2">
          <div>Dayinsure Short Term Insurance from Aviva</div>
          <div>{policyData.certificate_number}</div>
        </div>

        <div className="font-bold my-6">This schedule forms part of your policy</div>

        {/* Policyholder */}
        <div className="grid grid-cols-3 mb-2 gap-2">
          <div className="font-bold">The Policy Holder</div>
          <div>{policyData.driver_name}</div>
        </div>
        <div className="grid grid-cols-3 mb-2 gap-2">
          <div className="font-bold">Address</div>
          <div>
            {policyData.address_line_1}
            {policyData.address_line_2 ? `, ${policyData.address_line_2}` : ''}
            {`, ${policyData.city}, ${policyData.postcode}`}
          </div>
        </div>
        <div className="grid grid-cols-3 mb-1 gap-2">
          <div className="font-bold">Total Paid</div>
          <div>£{Number(policyData.policy_amount).toFixed(2)}</div>
        </div>
        <div className="grid grid-cols-3 mb-6 text-left text-[7pt]">
          <div></div>
          <div>
            The total price includes<br />
            Insurance Premium Tax (IPT) of £{(policyData.policy_amount * 0.12).toFixed(2)}<br />
            An admin fee payable to Dayinsure of £4.80
          </div>
        </div>

        {/* Vehicle Info */}
        <div className="mb-6">
          <div className="font-bold mb-1">Your Vehicle</div>
          <div className="grid grid-cols-3 mb-1 font-bold">
            <div>Make</div>
            <div>Model</div>
            <div>Registration Mark</div>
          </div>
          <div className="grid grid-cols-3 mb-6">
            <div>{policyData.make}</div>
            <div>{policyData.model}</div>
            <div>{policyData.registration}</div>
          </div>
        </div>

        {/* Excess */}
        <div className="grid grid-cols-3 mb-2 gap-2">
          <div className="font-bold">Excess</div>
          <div>£250.00</div>
        </div>

        {/* Drivers */}
        <div className="flex justify-between mb-6">
          <div>
            <div className="font-bold">Persons entitled to drive</div>
            <div>{policyData.driver_name}</div>
          </div>

          <div>
            <div className="font-bold">Date of Birth:</div>
            <div>{format(new Date(policyData.driver_dob), 'dd/MM/yyyy')}</div>
          </div>

          <div>
            <div className="font-bold">Licence:</div>
            <div>({policyData.driver_license})</div>
          </div>
        </div>

        {/* Limitations */}
        <div className="grid grid-cols-3 mb-4 gap-2">
          <div className="font-bold">Limitations as to use</div>
          <div className="col-span-2">
            Use for social, domestic and pleasure purposes and business use by the Policyholder excluding the carriage of passengers or goods for hire or reward.
          </div>
        </div>

        {/* RAC Legal */}
        <div className="mb-2">
          <div className="font-bold mb-1">RAC Motor Legal Expenses Cover Included.</div>
          <div>
            Refer to the separate RAC Motor Legal Expenses Policy Terms and Conditions for further information.
          </div>
        </div>

        {/* Final Notice */}
        <div className="mb-4">
          If the information in this Schedule is incorrect or does not meet your requirements, please tell us at once.<br />
          You are reminded of the need to notify any facts that we would take into account in our assessment or acceptance of this insurance. Failure to disclose all relevant facts may invalidate your policy, or result in your policy not operating fully. You should keep a written record of any information you give to us.
        </div>
      </div>

      {/* Footer */}
      <div>
        <hr className="border-t border-[#c2c2c2] my-4" />
        <div className="font-bold">This policy is non renewable.</div>
      </div>
    </div>
  );
};