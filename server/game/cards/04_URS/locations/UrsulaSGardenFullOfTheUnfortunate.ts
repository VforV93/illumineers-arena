import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { RelativePlayer } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ABANDON HOPE While you have an exerted character here, opposing characters get -1.

export default class UrsulaSGardenFullOfTheUnfortunate extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '102_URS',
            internalName: 'ursula\'s garden_full of the unfortunate',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[ABANDON HOPE] While you have an exerted character here, opposing characters get -1 <STRENGTH>.',
            condition: (context) =>
                context.source.charactersIn.some((c) => c.isCharacter() && c.exerted),
            targetController: RelativePlayer.Opponent,
            matchTarget: (card) => card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: -1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
