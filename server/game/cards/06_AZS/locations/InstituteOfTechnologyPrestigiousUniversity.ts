import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class InstituteOfTechnologyPrestigiousUniversity extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '170_AZS',
            internalName: 'institute of technology_prestigious university',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[WELCOME TO THE LAB] Inventor characters get +1 <STRENGTH> while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Inventor) &&
                card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });

        registrar.addTriggeredAbility({
            title: '[PUSH THE BOUNDARIES] At the start of your turn, if you have a character here, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.charactersIn.length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
