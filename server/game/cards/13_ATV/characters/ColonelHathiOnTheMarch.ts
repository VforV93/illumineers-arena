import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Hup, Two, Three, Four\ Whenever this character quests, you may move him to one of your locations for free.
// flavor_text: "March, march, march. No complaining."

export default class ColonelHathiOnTheMarch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '116_ATV',
            internalName: 'colonel hathi_on the march',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Hup, Two, Three, Four] Whenever this character quests, you may move him to one of your locations for free.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Location,
                zoneFilter: ZoneName.Location,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.moveToLocation((context) => ({
                    ignoreMoveCost: true,
                    charactersToMove: context.source,
                })),
            },
        });
    }
}
