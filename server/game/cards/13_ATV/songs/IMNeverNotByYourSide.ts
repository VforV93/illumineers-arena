import { SongCard } from '../../../core/card/SongCard';


// rules_text: <Sing Together> 5 (Any number of your or your teammates' characters with total cost 5 or more may {E} to sing this song for free.) Remove up to 4 damage total from any number of your characters. You gain 1 lore for each 1 damage removed this way.

export default class IMNeverNotByYourSide extends SongCard {
    protected override getImplementationId () {
        return {
            id: '33_ATV',
            internalName: 'i\'m never not by your side',
        };
    }
}
