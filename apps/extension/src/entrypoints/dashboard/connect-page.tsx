import { CardBody, GlowFrame } from '@onlyroi/ui';
import { connectFirm } from '../../firms/connect-firm';
import { ConnectView } from '../../popup/connect/connect-view';
import { POPUP_COPY } from '../../popup/copy';

/** The panel's list of firms on the dashboard's own page, where picking one shows its site and reads it. */
export function ConnectPage({ onBack }: { onBack(): void }) {
  const choose = (slug: string) => {
    // Started inside the click: the browser asks for site access only then.
    void connectFirm(slug);
    onBack();
  };
  return (
    <GlowFrame seamless>
      <CardBody>
        <ConnectView fill onBack={onBack} onChoose={choose} help={POPUP_COPY.connect.helpFullPage} />
      </CardBody>
    </GlowFrame>
  );
}
