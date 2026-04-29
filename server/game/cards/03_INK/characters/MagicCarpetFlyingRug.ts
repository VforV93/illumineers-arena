import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) FIND THE WAY — Move a character of yours to a location for free.
// flavor_text: Carpet and I can swoop in, grab the lore, and be back before anyone knows it!%—Aladdin

export default class MagicCarpetFlyingRug extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_INK',
            internalName: 'magic carpet_flying rug',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[FIND THE WAY] Move a character of yours to a location for free.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolvers: {
                character: {
                    activePromptTitle: 'Choose a character to move',
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                },
                location: {
                    activePromptTitle: 'Choose a location to move to',
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                },
            },
            then: (thenContext) => ({
                title: 'Move the chosen character to the location for free.',
                immediateEffect: AbilityHelper.immediateEffects.moveToLocation({
                    target: Array.isArray(thenContext.targets.location)
                        ? thenContext.targets.location[0]
                        : thenContext.targets.location,
                    charactersToMove: Array.isArray(thenContext.targets.character)
                        ? thenContext.targets.character
                        : [thenContext.targets.character],
                    ignoreMoveCost: true,
                }),
            }),
        });
    }
}
