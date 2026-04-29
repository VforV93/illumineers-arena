import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: HELP THE WOUNDED Whenever a character quests while here, remove up to 2 damage from them. If they're a Hero character, remove up to 4 damage instead.

export default class WinterCampMedicalTent extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '170_URS',
            internalName: 'winter camp_medical tent',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[HELP THE WOUNDED] Whenever a character quests while here, remove up to 2 damage from them. If they\'re a Hero character, remove up to 4 damage instead.',
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.owner === context.player,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const questingChar = context.event?.card;
                const isHero = questingChar?.hasSomeSubtype(Subtype.Hero) ?? false;
                const amount = isHero ? 4 : 2;
                return {
                    condition: () => questingChar != null && questingChar.damage > 0,
                    onTrue: AbilityHelper.immediateEffects.distributeHealingAmong((ctx) => ({
                        amountToDistribute: amount,
                        maxPerTarget: amount,
                        maxTargets: 1,
                        canChooseNoTargets: false,
                        isRemoving: true,
                        cardCondition: (c) => c === ctx.events[0]?.card,
                    })),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                };
            }),
        });
    }
}
