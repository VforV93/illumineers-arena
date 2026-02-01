import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { EffectName, GainLoreType, Subtype } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';

export default class TheThunderquack extends ItemCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '202_WSP',
            internalName: 'the thunderquack',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[VIGILANTE JUSTICE] All opposing characters gain the Villain classification.',
            matchTarget: (card, context) => card.isCharacter() && card.owner === context.source.owner.opponent,
            ongoingEffect: OngoingEffectBuilder.card.static(EffectName.GainSubtype, Subtype.Villain)
        });

        registrar.addActionAbility({
            title: '[LAY OF THE LAND] <EXERT> — If a character was banished in a challenge this turn, gain 1 lore.',
            cost: AbilityHelper.costs.exhaustSelf(),
            // when: {
            //     onRoundEnded: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            // },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: () =>
                    this.charactersDefeatedThisPhaseWatcher.someUnitDefeatedThisPhase(
                        (entry) => entry.defeatSourceType === DefeatSourceType.Attack
                    ),
                onTrue: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
