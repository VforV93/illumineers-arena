import { WildcardRelativePlayer } from '../Constants';
import { ZoneName } from '../Constants';
import type { Player } from '../Player';
import { PlayerZone } from './PlayerZone';
import * as Helpers from '../utils/Helpers.js';
import type { AbilityContext } from '../ability/AbilityContext';
import type { IPlayableCard } from '../card/baseClasses/PlayableCard';
import type Game from '../Game';
import { registerState } from '../state/class-decorators';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class InkwellZone extends PlayerZone<IPlayableCard> {
    public override readonly hiddenForPlayers: WildcardRelativePlayer.Any;
    public override readonly name: ZoneName.Inkwell;

    public get exertedInkCount() {
        return this.exertedInks.length;
    }

    public get exertedInks() {
        return this.cards.filter((card) => card.exerted);
    }

    public get readyInkCount() {
        return this.readyInks.length;
    }

    public get readyInks() {
        return this.cards.filter((card) => !card.exerted);
    }

    public constructor(game: Game, owner: Player) {
        super(game, owner);

        this.hiddenForPlayers = WildcardRelativePlayer.Any;
        this.name = ZoneName.Inkwell;
    }

    public rearrangeInkExertState(context: AbilityContext): void {
        const exertCount = this.exertedInkCount;
        // Cards is an accessor and a copy of the array.
        let cards = this.cards;
        this.cards.forEach((card) => card.exerted = false);
        Helpers.shuffleArray(this.cardsRefs, context.game.randomGenerator);

        // Reacquire cards array in new, shuffled order.
        cards = this.cards;

        let exerted = 0;

        for (let i = 0; i < exertCount; i++) {
            if (cards[i].exerted === false) {
                cards[i].exerted = true;
                exerted++;
            }
            if (exerted === exertCount) {
                break;
            }
        }
    }

    public hideInkedThisTurnCards() {
        this.cards.forEach((card) => card.inkedThisTurnVisible = false);
    }
}
