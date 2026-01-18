import { CharacterCard } from '../../../core/card/CharacterCard';


export default class OlafTrustingCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_URS',
            internalName: 'olaf_trusting companion',
        };
    }
}
