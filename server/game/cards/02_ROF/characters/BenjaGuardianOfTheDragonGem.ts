import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

export default class BenjaGuardianOfTheDragonGem extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '174_ROF',
            internalName: 'benja_guardian of the dragon gem',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[WE HAVE A CHOICE] When you play this character, you may banish chosen item.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}