import LegalDocument from "@/components/legal/legal-document";
import { H2 } from "@/components/docs/heading";

export default function LicensePage() {
  return (
    <LegalDocument title="Ravexzero Community License 1.0" updated="2026" current="/legal/license"
    toc={[
      { id: "definitions", title: "1. Definitions" },
      { id: "permitted-uses", title: "2. Permitted uses" },
      { id: "restrictions", title: "3. Restrictions" },
      { id: "commercial-licensing", title: "4. Commercial licensing" },
      { id: "contributions", title: "5. Contributions" },
      { id: "ownership", title: "6. Ownership" },
      { id: "warranty", title: "7. Warranty" },
    ]}>
      <section>
        <p>Copyright (c) 2026 Ravexcode. All rights reserved.</p>
        <p>
          Ravexzero is source-available software. The source code is publicly accessible for transparency, education, personal use, and community contributions. This license does <strong>not</strong> grant permission to use the Software commercially.
        </p>
      </section>
      <section>
        <H2 id="definitions">1. Definitions</H2>
        <ul>
          <li>Software refers to the Ravexzero source code, documentation, assets, and all associated files.</li>
          <li>Commercial Use means any activity intended to generate revenue or other commercial advantage, directly or indirectly.</li>
        </ul>
      </section>
      <section>
        <H2 id="permitted-uses">2. Permitted uses</H2>
        <p>You may:</p>
        <ul>
          <li>View, download, and study the source code.</li>
          <li>Fork the repository for personal or educational purposes.</li>
          <li>Modify the Software for your own personal use.</li>
          <li>Submit pull requests or contribute improvements to the official repository.</li>
          <li>Use portions of the code for learning and experimentation.</li>
        </ul>
      </section>
      <section>
        <H2 id="restrictions">3. Restrictions</H2>
        <p>Without prior written permission from Ravexcode, you may <strong>not</strong>:</p>
        <ul>
          <li>Sell the Software or any derivative work.</li>
          <li>Offer the Software as a hosted or managed service.</li>
          <li>Deploy the Software for customers or third parties.</li>
          <li>Use the Software, in whole or in part, in a commercial product or service.</li>
          <li>Remove or modify copyright or license notices.</li>
          <li>Rebrand, clone, or redistribute Ravexzero as a competing product.</li>
          <li>Use the Software in any activity that directly or indirectly generates revenue.</li>
        </ul>
      </section>
      <section>
        <H2 id="commercial-licensing">4. Commercial licensing</H2>
        <p>
          Commercial licenses are available separately. For commercial licensing inquiries, write to <a href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>.
        </p>
      </section>
      <section>
        <H2 id="contributions">5. Contributions</H2>
        <p>
          By submitting a contribution to this repository, you agree that your contribution may be incorporated into Ravexzero and distributed under this license or any future version of this license.
        </p>
      </section>
      <section>
        <H2 id="ownership">6. Ownership</H2>
        <p>
          The Software is licensed, not sold. All intellectual property rights remain the exclusive property of Ravexcode.
        </p>
      </section>
      <section>
        <H2 id="warranty">7. Warranty</H2>
        <p>
          THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
        </p>
        <p>
          IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES, OR OTHER LIABILITY ARISING FROM THE SOFTWARE OR ITS USE.
        </p>
      </section>
    </LegalDocument>
  );
}
