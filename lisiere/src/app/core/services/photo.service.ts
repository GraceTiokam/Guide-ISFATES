import { Injectable } from '@angular/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { nouvelIdentifiant } from '../utils/identifiant';

const DOSSIER = 'photos';
const COTE_MAX_PX = 1600;

export type SourcePhoto = 'appareil' | 'galerie';

export class ErreurPhoto extends Error {}

/** Prise de vue (Capacitor Camera) et conservation des photos du carnet (Capacitor Filesystem). */
@Injectable({ providedIn: 'root' })
export class PhotoService {
  /** Renvoie la photo réduite, ou `null` si l'utilisateur a renoncé. */
  async obtenir(source: SourcePhoto): Promise<Blob | null> {
    try {
      const chemin =
        source === 'appareil'
          ? (await Camera.takePhoto({ quality: 85, correctOrientation: true })).webPath
          : (await Camera.chooseFromGallery({ mediaType: MediaTypeSelection.Photo, limit: 1 }))
              .results[0]?.webPath;
      if (!chemin) {
        return null;
      }
      const original = await (await fetch(chemin)).blob();
      return await this.reduire(original);
    } catch (erreur) {
      if (this.estAnnulation(erreur)) {
        return null;
      }
      throw new ErreurPhoto(this.message(erreur, source));
    }
  }

  async enregistrer(photo: Blob): Promise<string> {
    const nom = `${nouvelIdentifiant()}.jpg`;
    await Filesystem.writeFile({
      path: `${DOSSIER}/${nom}`,
      data: await this.enBase64(photo),
      directory: Directory.Data,
      recursive: true,
    });
    return nom;
  }

  /** Adresse utilisable dans une balise `<img>`. */
  async url(nom: string): Promise<string> {
    const fichier = { path: `${DOSSIER}/${nom}`, directory: Directory.Data };
    if (Capacitor.isNativePlatform()) {
      return Capacitor.convertFileSrc((await Filesystem.getUri(fichier)).uri);
    }
    const { data } = await Filesystem.readFile(fichier);
    return `data:image/jpeg;base64,${data as string}`;
  }

  async supprimer(nom: string): Promise<void> {
    try {
      await Filesystem.deleteFile({ path: `${DOSSIER}/${nom}`, directory: Directory.Data });
    } catch {
      // Le fichier a déjà disparu : le résultat voulu est atteint.
    }
  }

  /** Une photo de téléphone pèse plusieurs mégaoctets, bien plus que ce qu'un carnet demande. */
  private async reduire(original: Blob): Promise<Blob> {
    const image = await createImageBitmap(original);
    const echelle = Math.min(1, COTE_MAX_PX / Math.max(image.width, image.height));
    const toile = document.createElement('canvas');
    toile.width = Math.round(image.width * echelle);
    toile.height = Math.round(image.height * echelle);
    toile.getContext('2d')?.drawImage(image, 0, 0, toile.width, toile.height);
    image.close();
    return new Promise((resoudre, rejeter) =>
      toile.toBlob(
        (blob) => (blob ? resoudre(blob) : rejeter(new Error('Conversion impossible'))),
        'image/jpeg',
        0.85,
      ),
    );
  }

  private enBase64(photo: Blob): Promise<string> {
    return new Promise((resoudre, rejeter) => {
      const lecteur = new FileReader();
      lecteur.onload = () => resoudre((lecteur.result as string).split(',')[1]);
      lecteur.onerror = () => rejeter(lecteur.error);
      lecteur.readAsDataURL(photo);
    });
  }

  private estAnnulation(erreur: unknown): boolean {
    const { code, message = '' } = (erreur ?? {}) as { code?: string; message?: string };
    return (
      ['OS-PLUG-CAMR-0006', 'OS-PLUG-CAMR-0020'].includes(code ?? '') || /cancel/i.test(message)
    );
  }

  private message(erreur: unknown, source: SourcePhoto): string {
    const code = (erreur as { code?: string } | null)?.code;
    if (code === 'OS-PLUG-CAMR-0003' || code === 'OS-PLUG-CAMR-0005') {
      return 'L’accès aux photos est refusé. Autorisez-le dans les réglages de l’appareil.';
    }
    return source === 'appareil'
      ? 'L’appareil photo n’est pas disponible. Vous pouvez choisir une image existante.'
      : 'Cette image n’a pas pu être lue. Essayez-en une autre.';
  }
}
