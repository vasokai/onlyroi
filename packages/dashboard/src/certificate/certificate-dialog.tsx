import {
  CERTIFICATE_SHAPES,
  renderCertificate,
  SHAPES,
  type Certificate,
  type CertificateShape,
} from '@onlyroi/certificate';
import { Button, Dialog, Notice, Segmented } from '@onlyroi/ui';
import { useEffect, useMemo, useState } from 'react';
import { COPY } from '../copy';
import { rasterize } from './rasterize';
import { useCertificateParts, type CertificateParts } from './use-certificate-parts';

const SVG_TYPE = 'image/svg+xml;charset=utf-8';
type Told = 'copied' | 'copyFailed' | 'failed' | null;

interface CertificateDialogProps {
  /** The firms the certificate shows, by their slugs. */
  firms: readonly string[];
  /** What the saved file is called after, such as the firm. */
  fileName: string;
  /** Writes the certificate once its signer and firms are read in. */
  make(parts: CertificateParts): Certificate;
  onClose(): void;
}

/** Shows a certificate in each shape a feed takes, and hands it over as a picture. Nothing leaves the device. */
export function CertificateDialog({ firms, fileName, make, onClose }: CertificateDialogProps) {
  const text = COPY.certificate;
  const state = useCertificateParts(firms);
  const [shape, setShape] = useState<CertificateShape>('post');
  const [told, setTold] = useState<Told>(null);
  const ready = state.status === 'ready' ? state.parts : null;
  const certificate = useMemo(() => (ready ? make(ready) : null), [ready, make]);
  const svg = useMemo(
    () => (ready && certificate ? renderCertificate(certificate, shape, ready.fonts) : null),
    [ready, certificate, shape],
  );
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!svg) return;
    const address = URL.createObjectURL(new Blob([svg], { type: SVG_TYPE }));
    setPreview(address);
    return () => URL.revokeObjectURL(address);
  }, [svg]);

  const size = CERTIFICATE_SHAPES[shape];
  const png = () => (svg ? rasterize(svg, size.width, size.height) : Promise.reject(new Error('not drawn yet')));
  const download = () =>
    void png()
      .then((picture) => {
        const address = URL.createObjectURL(picture);
        const link = document.createElement('a');
        link.href = address;
        link.download = `${text.fileName(fileName)}-${shape}.png`;
        link.click();
        URL.revokeObjectURL(address);
      })
      .catch(() => setTold('failed'));
  const copy = () =>
    void png()
      .then((picture) => navigator.clipboard.write([new ClipboardItem({ [picture.type]: picture })]))
      .then(() => setTold('copied'))
      .catch(() => setTold('copyFailed'));

  return (
    <Dialog
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={text.title}
      description={text.lead}
      closeLabel={text.close}
    >
      <div className="flex flex-col items-center gap-4 px-5 pb-6 max-sm:px-4">
        <Segmented<CertificateShape>
          label={text.shapeLabel}
          value={shape}
          options={SHAPES.map((value) => ({ value, label: text.shapes[value] }))}
          onChange={(next) => {
            setShape(next);
            setTold(null);
          }}
        />
        {state.status === 'failed' ? <Notice tone="error">{text.failed}</Notice> : null}
        {state.status === 'loading' ? <Notice>{text.preparing}</Notice> : null}
        {preview && certificate ? (
          <img
            src={preview}
            alt={text.preview(certificate.label, certificate.amount)}
            width={size.width}
            height={size.height}
            className="h-auto max-h-[60vh] w-auto max-w-full rounded-md"
          />
        ) : null}
        {certificate && !certificate.result ? (
          <p className="max-w-md text-center text-xs text-ink-muted">{text.unverified}</p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-2">
          <Button disabled={!svg} onClick={download}>
            {text.download}
          </Button>
          <Button variant="secondary" disabled={!svg} onClick={copy}>
            {told === 'copied' ? text.copied : text.copy}
          </Button>
        </div>
        {told === 'copyFailed' || told === 'failed' ? (
          <p role="status" className="text-xs text-warn">
            {text[told]}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
