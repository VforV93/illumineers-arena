import { CharacterCard } from '../../../core/card/CharacterCard';


export default class HerculesTrueHero extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '181_TFC',
            internalName: 'hercules_true hero',
        };
    }
}
