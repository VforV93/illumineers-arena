import { CharacterCard } from '../../../core/card/CharacterCard';


export default class DonaldDuckMusketeerSoldier extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '8_URS',
            internalName: 'donald duck_musketeer soldier',
        };
    }
}
