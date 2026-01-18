import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MickeyMouseTrueFriend extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '12_TFC',
            internalName: 'mickey mouse_true friend',
        };
    }
}
