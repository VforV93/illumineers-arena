import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: Choose one: • Banish chosen character with 2 {S} or less. • If 2 or more other cards were put into your discard this turn, banish chosen character.

export default class FireflySwarm extends ActionCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '130_WIL',
            internalName: 'firefly swarm',
        };
    }

    public override setupStateWatchers(registrar: StateWatcherRegistrar) {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Banish chosen character with 2 <STRENGTH> or less. • If 2 or more other cards were put into your discard this turn, banish chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: (context) => {
                    const baseChoices = {
                        ['Banish chosen character with 2 <STRENGTH> or less']: AbilityHelper.immediateEffects.selectCard({
                            cardTypeFilter: CardType.Character,
                            zoneFilter: ZoneName.Character,
                            controller: WildcardRelativePlayer.Any,
                            cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                            immediateEffect: AbilityHelper.immediateEffects.defeat(),
                        }),
                    };

                    // Count cards other than this action itself that were put into the player's discard this turn
                    const otherCardsInDiscard = this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                        (entry) => entry.owner === context.player && entry.card !== context.source
                    );

                    if (otherCardsInDiscard >= 2) {
                        return {
                            ...baseChoices,
                            ['If 2 or more other cards were put into your discard this turn, banish chosen character']: AbilityHelper.immediateEffects.selectCard({
                                cardTypeFilter: CardType.Character,
                                zoneFilter: ZoneName.Character,
                                controller: WildcardRelativePlayer.Any,
                                immediateEffect: AbilityHelper.immediateEffects.defeat(),
                            }),
                        };
                    }

                    return baseChoices;
                },
            }),
        });
    }
}
