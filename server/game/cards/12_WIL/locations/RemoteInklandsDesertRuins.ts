import { LocationCard } from '../../../core/card/LocationCard';


// rules_text: \Eroding Winds\ At the start of your turn, put the top card of your deck into your discard. \Successful Expedition\ Characters get +2 {S} while here.

export default class RemoteInklandsDesertRuins extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '135_WIL',
            internalName: 'remote inklands_desert ruins',
        };
    }
}
