import { CharacterCard } from '../../../core/card/CharacterCard';


export default class FixItFelixJrTrustyBuilder extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '10_SSK',
            internalName: 'fix-it felix, jr._trusty builder',
        };
    }
}
