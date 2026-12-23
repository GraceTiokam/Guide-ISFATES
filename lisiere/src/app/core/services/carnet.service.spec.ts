import { TestBed } from '@angular/core/testing';
import { SaisieObservation } from '../models/observation.model';
import { CarnetService } from './carnet.service';
import { PhotoService } from './photo.service';
import { StockageService } from './stockage.service';

const saisie = (partiel: Partial<SaisieObservation> = {}): SaisieObservation => ({
  espece: { id: 1, nom: 'Gui', nomLatin: 'Viscum album', groupe: 'plantes', photoUrl: null },
  date: '2026-04-10',
  nombre: 1,
  lieuDit: '',
  note: '',
  coordonnees: null,
  photo: null,
  ...partiel,
});

describe('CarnetService', () => {
  const donnees = new Map<string, unknown>();
  const stockage = {
    lire: vi.fn(async (cle: string) => donnees.get(cle) ?? null),
    ecrire: vi.fn(async (cle: string, valeur: unknown) => void donnees.set(cle, valeur)),
  };
  const photos = { supprimer: vi.fn(async () => undefined) };
  let carnet: CarnetService;

  beforeEach(() => {
    donnees.clear();
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: StockageService, useValue: stockage },
        { provide: PhotoService, useValue: photos },
      ],
    });
    carnet = TestBed.inject(CarnetService);
  });

  it('trie de la plus récente à la plus ancienne et compte les espèces', async () => {
    await carnet.ajouter(saisie({ date: '2026-01-02' }));
    await carnet.ajouter(saisie({ date: '2026-05-01' }));
    expect(carnet.observations().map((o) => o.date)).toEqual(['2026-05-01', '2026-01-02']);
    expect(carnet.idsEspeces().size).toBe(1);
  });

  it('retrouve les observations enregistrées', async () => {
    const { id } = await carnet.ajouter(saisie());
    await carnet.restaurer();
    expect(carnet.trouver(id)?.espece.nom).toBe('Gui');
  });

  it('efface l’ancienne photo quand elle est remplacée, puis la nouvelle à la suppression', async () => {
    const { id } = await carnet.ajouter(saisie({ photo: 'a.jpg' }));
    await carnet.modifier(id, saisie({ photo: 'b.jpg', nombre: 4 }));
    expect(carnet.trouver(id)?.nombre).toBe(4);
    expect(photos.supprimer).toHaveBeenLastCalledWith('a.jpg');
    await carnet.supprimer(id);
    expect(photos.supprimer).toHaveBeenLastCalledWith('b.jpg');
    expect(carnet.observations()).toEqual([]);
  });

  it('ne modifie pas l’affichage si l’écriture échoue', async () => {
    stockage.ecrire.mockRejectedValueOnce(new Error('plein'));
    await expect(carnet.ajouter(saisie())).rejects.toThrow('plein');
    expect(carnet.observations()).toEqual([]);
  });
});
