import { CharacterCard } from '../../../core/card/CharacterCard';


export default class KocoumDefenderOfTheTribe extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '11_ATV',
            internalName: 'kocoum_defender of the tribe',
        };
    }
}
