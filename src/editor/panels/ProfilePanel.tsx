import type { Link } from '../../content/schema';
import { StorageMeter } from '../assets/StorageMeter';
import { ItemList } from '../fields/ItemList';
import { TextField } from '../fields/TextField';
import { UploadField } from '../fields/UploadField';
import { UrlField } from '../fields/UrlField';
import { useEditorStore } from '../store';
import { Panel } from './Panel';

const emptyLink = (): Link => ({ label: '', url: '' });

export function ProfilePanel() {
  const profile = useEditorStore((s) => s.content.profile);
  const { setProfile } = useEditorStore.getState();

  return (
    <Panel title="Profile">
      <TextField label="Full name" value={profile.name} onChange={(name) => setProfile({ name })} />
      <TextField
        label="Headline"
        placeholder="What you do, in one line"
        value={profile.headline}
        onChange={(headline) => setProfile({ headline })}
      />
      <TextField
        label="Location"
        value={profile.location}
        onChange={(location) => setProfile({ location })}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Email"
          type="email"
          maxLength={254}
          value={profile.email}
          onChange={(email) => setProfile({ email })}
        />
        <TextField
          label="Phone"
          type="tel"
          maxLength={40}
          value={profile.phone}
          onChange={(phone) => setProfile({ phone })}
        />
      </div>
      <UploadField
        label="Photo"
        kind="image"
        value={profile.photo}
        onChange={(photo) => setProfile({ photo })}
      />
      <UploadField
        label="Résumé (PDF)"
        kind="pdf"
        value={profile.resume}
        onChange={(resume) => setProfile({ resume })}
      />
      <StorageMeter />
      <div>
        <h3 className="mb-2 text-xs font-medium text-stone-600">Links</h3>
        <ItemList
          items={profile.links}
          itemName="Link"
          maxItems={20}
          createItem={emptyLink}
          onChange={(links) => setProfile({ links })}
          renderItem={(link, update) => (
            <>
              <TextField
                label="Link label"
                placeholder="LinkedIn"
                value={link.label}
                onChange={(label) => update({ ...link, label })}
              />
              <UrlField
                label="Link URL"
                value={link.url}
                onChange={(url) => update({ ...link, url })}
              />
            </>
          )}
        />
      </div>
    </Panel>
  );
}
