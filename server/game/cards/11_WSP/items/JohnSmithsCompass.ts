import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { AttacksThisPhaseWatcher } from '../../../stateWatchers/AttacksThisPhaseWatchers';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';

export default class JohnSmithsCompass extends ItemCard {
    private attacksThisPhaseWatcher: AttacksThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '33_WSP',
            internalName: 'john smith\'s compass',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.attacksThisPhaseWatcher = AbilityHelper.stateWatchers.attacksThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SPINNING ARROW] At the end of your turn, if a character of yours challenged this turn, banish this item.',
            when: {
                onRoundEnded: (event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner && this.attacksThisPhaseWatcher.someUnitAttackedControlledByPlayer({ controller: context.source.owner });
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat()
        });

        registrar.addTriggeredAbility({
            title: '[YOUR PATH] At the end of your turn, if none of your characters challenged this turn, reveal the top card of your deck. If it\'s a character card with cost 3 or less or named Pocahontas, you may put it into your hand. Otherwise, put it on the bottom of your deck.',
            when: {
                onRoundEnded: (event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner && !this.attacksThisPhaseWatcher.someUnitAttackedControlledByPlayer({ controller: context.source.owner });
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.reveal((context) => ({
                target: context.player.getTopCardOfDeck(),
                useDisplayPrompt: true
            })),
            then: (thenContext) => {
                return {
                    title: 'Put a character card with cost 3 or less or named Pocahontas into your hand',
                    thenCondition: () => thenContext.player.getTopCardOfDeck()?.isCharacter() && (thenContext.player.getTopCardOfDeck()?.cost <= 3 || thenContext.player.getTopCardOfDeck()?.hasName('Pocahontas')),
                    immediateEffect: AbilityHelper.immediateEffects.moveSpecificCard({ target: thenContext.player.getTopCardOfDeck() })
                };
            }
        });
    }
}