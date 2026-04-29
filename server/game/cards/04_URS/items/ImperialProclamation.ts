import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CALL TO THE FRONT Whenever one of your characters challenges another character, you pay 1 less for the next character you play this turn.
// flavor_text: By order of the Emperor, one man from every family must serve in the Imperial Army. —Chi Fu

export default class ImperialProclamation extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '131_URS',
            internalName: 'imperial proclamation',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[CALL TO THE FRONT] Whenever one of your characters challenges another character, you pay 1 less for the next character you play this turn.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.controller === context.source.controller &&
                    event.attack.targets.some((t) => t.isCharacter()),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
