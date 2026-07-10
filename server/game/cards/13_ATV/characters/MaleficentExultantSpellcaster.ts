import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MaleficentExultantSpellcaster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '39_ATV',
            internalName: 'maleficent_exultant spellcaster',
        };
    }
}
