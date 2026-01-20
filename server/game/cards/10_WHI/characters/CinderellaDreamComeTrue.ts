import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PhaseName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CinderellaDreamComeTrue extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '155_WHI',
            internalName: 'cinderella_dream come true'
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.',
            when: {
                onPhaseEnded: (event, context) => {
                    return event.phase === PhaseName.Action && context.game.actionPhaseActivePlayer === context.source.owner && this.cardsPlayedThisPhaseWatcher.getCardsPlayed((playedCardEntry) => playedCardEntry.playedBy === context.source.owner && playedCardEntry.card.isCharacter() && playedCardEntry.card.hasSomeSubtype(Subtype.Princess)).length > 0;
                }
            },
            optional: true,
            targetResolver: {
                hideCancel: true,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            },
            ifYouDo: {
                title: 'Draw a card',
                immediateEffect: AbilityHelper.immediateEffects.draw()
            }
        });
    }
}
