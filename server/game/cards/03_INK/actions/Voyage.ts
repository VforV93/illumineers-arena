import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Move up to 2 characters of yours to the same location for free.
// flavor_text: We were voyagers! Why'd we stop? —Moana

export default class Voyage extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '131_INK',
            internalName: 'voyage',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Move up to 2 characters of yours to the same location for free.',
            targetResolvers: {
                characters: {
                    activePromptTitle: 'Choose up to 2 of your characters to move',
                    mode: TargetMode.UpTo,
                    numCards: 2,
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                },
                location: {
                    activePromptTitle: 'Choose a location to move them to',
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                },
            },
            then: (thenContext) => ({
                title: 'Move the selected characters to the location for free.',
                immediateEffect: AbilityHelper.immediateEffects.moveToLocation({
                    target: Array.isArray(thenContext.targets.location)
                        ? thenContext.targets.location[0]
                        : thenContext.targets.location,
                    charactersToMove: Array.isArray(thenContext.targets.characters)
                        ? thenContext.targets.characters
                        : [thenContext.targets.characters],
                    ignoreMoveCost: true,
                }),
            }),
        });
    }
}
