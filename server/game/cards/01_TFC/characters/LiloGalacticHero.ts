import { CharacterCard } from '../../../core/card/CharacterCard';


export default class LiloGalacticHero extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '184_TFC',
            internalName: 'lilo_galactic hero',
        };
    }
}
