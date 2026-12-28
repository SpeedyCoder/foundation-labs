import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/tools";

import { UuidGenerator } from "./UuidGenerator";

export const metadata = toolMetadata("uuid-generator");

export default function UuidGeneratorPage() {
  return (
    <ToolPage
      slug="uuid-generator"
      about={
        <>
          <h2>What is a version 4 UUID?</h2>
          <p>
            A UUID is a 128-bit identifier, written as 32 hexadecimal digits in
            five groups. In version 4, 122 of those bits are random. The other 6
            mark the version and variant, which is why the third group always
            starts with a 4.
          </p>
          <h2>Can two UUIDs be the same?</h2>
          <p>
            In theory, yes. In practice you would have to generate about 2.7
            quintillion of them before the odds of a single duplicate reached
            50%.
          </p>
          <h2>Are these UUIDs safe to use in production?</h2>
          <p>
            Yes. Your browser creates them with its cryptographic random number
            generator, and this site never sees them. Treat a UUID as an
            identifier rather than a password, though. Use a dedicated token
            format for secrets.
          </p>
        </>
      }
    >
      <UuidGenerator />
    </ToolPage>
  );
}
